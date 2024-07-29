<script setup>
import { ref } from "vue";
import { useAuthStore } from "@/stores/authStore";

// loading store
const authStore = useAuthStore();

// Get env URL
const envURL = import.meta.env.VITE_AWS_FILE_BUCKET;
console.log(envURL);

// get user signature
const userSignature = ref(authStore.getAuthUser.signatureFile);

// if user has signature, set selectedSignatureOption to signatureExists
const selectedSignatureOption = ref(
  userSignature.value ? "signatureExists" : "drawSignature"
);

const signature = ref("");
const manualCanvas = ref(null);
const inputCanvas = ref(null);
const sign = ref(false);
const manualSignature = ref(false);
const prevX = ref(null);
const prevY = ref(null);
const required = ref(false);

const addSignature = () => {
  inputCanvas.value.getContext("2d").font = "26px PlaywriteBEVLG";
  inputCanvas.value
    .getContext("2d")
    .clearRect(0, 0, inputCanvas.value.width, inputCanvas.value.height);
  inputCanvas.value.getContext("2d").fillText(signature.value, 10, 80);
};

const onMouseDown = ($event) => {
  sign.value = true;
  manualSignature.value = true;
  prevX.value = $event.offsetX;
  prevY.value = $event.offsetY;
};

const onMouseMove = ($event) => {
  if (sign.value) {
    const currX = $event.offsetX;
    const currY = $event.offsetY;
    draw(prevX.value, prevY.value, currX, currY);
    prevX.value = currX;
    prevY.value = currY;
  }
};

const draw = (depX, depY, destX, destY) => {
  manualCanvas.value.getContext("2d").lineWidth = 2;
  manualCanvas.value.getContext("2d").beginPath();
  manualCanvas.value.getContext("2d").moveTo(depX, depY);
  manualCanvas.value.getContext("2d").lineTo(destX, destY);
  manualCanvas.value.getContext("2d").closePath();
  manualCanvas.value.getContext("2d").stroke();
};

const clearCanvas = () => {
  manualCanvas.value
    .getContext("2d")
    .clearRect(0, 0, manualCanvas.value.width, manualCanvas.value.height);
  manualSignature.value = false;
};

const signatureCheck = async () => {
  if (selectedSignatureOption.value !== "signatureExists") {
    if (
      selectedSignatureOption.value === "drawSignature" &&
      !manualCanvas.value
        .getContext("2d")
        .getImageData(0, 0, manualCanvas.value.width, manualCanvas.value.height)
        .data.some((channel) => channel !== 0)
    ) {
      required.value = true;
      return false;
    } else if (
      selectedSignatureOption.value === "typeSignature" &&
      !signature.value
    ) {
      required.value = true;
      return false;
    }
  }
  required.value = false;
  return true;
};

const getSignatureFile = async () => {
  let imgURL = null;
  let imgBlob = null;

  if (manualSignature.value != false) {
    imgURL = manualCanvas.value
      .toDataURL("image/png")
      .replace("image/png", "image/octet-stream");
  } else {
    imgURL = inputCanvas.value
      .toDataURL("image/png")
      .replace("image/png", "image/octet-stream");
  }

  let arr = imgURL.split(","),
    mime = arr[0].match(/:(.*?);/)[1],
    bstr = atob(arr[1]),
    n = bstr.length,
    u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  imgBlob = new Blob([u8arr], { type: mime });

  return new File([imgBlob], "signature.png", { type: "image/png" });
};

defineExpose({ getSignatureFile, signatureCheck, selectedSignatureOption });
</script>

<template>
  <div class="container p-3">
    <!-- Signature Option Select -->
    <div class="row mb-2">
      <div class="col">
        <!-- Signature Exist -->
        <div class="form-check mb-2" v-if="userSignature">
          <input
            class="form-check-input"
            type="radio"
            name="signatureOption"
            value="signatureExists"
            id="signatureExists"
            v-model="selectedSignatureOption"
          />
          <label class="form-check-label" for="signatureExists">
            Use Existing Signature
          </label>
        </div>

        <div class="form-check form-check-inline">
          <input
            class="form-check-input"
            type="radio"
            name="signatureOption"
            value="drawSignature"
            id="drawSignature"
            v-model="selectedSignatureOption"
          />
          <label class="form-check-label" for="drawSignature">
            Draw your Signature
          </label>
        </div>
        <div class="form-check form-check-inline">
          <input
            class="form-check-input"
            type="radio"
            name="signatureOption"
            value="typeSignature"
            id="typeSignature"
            v-model="selectedSignatureOption"
          />
          <label class="form-check-label" for="typeSignature">
            Type your Signature
          </label>
        </div>
      </div>
    </div>

    <!-- Type Signature -->
    <div class="row" v-if="selectedSignatureOption == 'signatureExists'">
      <div class="mt-3">
        <img :src="envURL + '/' + userSignature" alt="signature" />
      </div>
    </div>

    <!-- Type Signature -->
    <div class="row" v-else-if="selectedSignatureOption == 'typeSignature'">
      <div class="inputTypeSignature">
        <label for="signature">Type your signature</label>
        <input
          autocomplete="off"
          type="text"
          class="form-control"
          id="signature"
          v-model="signature"
          @input="addSignature"
        />
      </div>
      <div class="mt-3">
        <canvas ref="inputCanvas" />
      </div>
    </div>

    <!-- Draw Signature -->
    <div class="row" v-else>
      <div class="col">
        <p class="mb-1" for="signature">Draw your signature</p>
        <canvas
          id="manualCanvas"
          ref="manualCanvas"
          @mousedown="onMouseDown"
          @mousemove="onMouseMove"
          @mouseup="sign = false"
          @mouseout="sign = false"
        /><br />
        <button class="btn btn-sm btn-info mt-1" @click="clearCanvas">
          Clear signature
        </button>
      </div>
    </div>
    <h6 class="mt-2 text-danger" v-if="required">Signature is Required</h6>
  </div>
</template>

<style scoped>
canvas {
  border: 1px solid black;
  background-color: white;
}
canvas#manualCanvas {
  cursor: pointer;
}
.inputTypeSignature {
  max-width: 325px;
}
</style>
