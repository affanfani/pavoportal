<script setup>
import { ref, computed } from "vue";
import { useAuthStore } from "@/stores/authStore";
import { useApplicationStore } from "../../stores/applicationStore";
import { useInsuredStore } from "../../stores/insuredStore";

// loading store
const authStore = useAuthStore();
const applicationStore = useApplicationStore();
const insuredStore = useInsuredStore();


const applicationData = computed(() => applicationStore.getApplicationDetailsData);
const paymentData = computed(() => insuredStore.getApplicationPaymentData);


const props = defineProps({
  small: {
    type: Boolean,
  },
  source: {
    type: String,
    default: ''
  },
  provider: {
    type: String,
    default: ''
  }
});

// Get env URL
const envURL = import.meta.env.VITE_AWS_FILE_BUCKET;

// get user signature
const userSignature = ref(authStore.getAuthUser.signatureFile);

// if user has signature, set selectedSignatureOption to signatureExists
const selectedSignatureOption = ref(
  userSignature.value ? "signatureExists" : "drawSignature"
);

const selectedCanvas = ref("inputCanvas");
const fullName = ref("");
const jobTitle = ref("");
const signature = ref("");
const inputSignature = ref(null);
const manualCanvas = ref(null);
const inputCanvas = ref(null);
const inputCanvas1 = ref(null);
const inputCanvas2 = ref(null);
const inputCanvas3 = ref(null);
const sign = ref(false);
const manualSignature = ref(false);
const prevX = ref(null);
const prevY = ref(null);
const required = ref(false);
const fullNameError = ref("");
const jobTitleError = ref("");

const drawSignature = (canvasRef, font, text) => {
  const ctx = canvasRef.value.getContext("2d");
  ctx.font = font;
  ctx.clearRect(0, 0, canvasRef.value.width, canvasRef.value.height);
  ctx.fillText(text, 10, 35);
};

const addSignature = () => {
  drawSignature(inputCanvas, "45px HelloKetta", signature.value);
  drawSignature(inputCanvas1, "39px GreatDay", signature.value);
  drawSignature(inputCanvas2, "26px Caveat", signature.value);
  drawSignature(inputCanvas3, "26px GreatVibes", signature.value);
};

const getEventCoordinates = (event) => {
  const rect = manualCanvas.value.getBoundingClientRect();
  const scaleX = manualCanvas.value.width / rect.width;
  const scaleY = manualCanvas.value.height / rect.height;

  if (event.touches && event.touches.length > 0) {
    return {
      x: (event.touches[0].clientX - rect.left) * scaleX,
      y: (event.touches[0].clientY - rect.top) * scaleY
    };
  } else {
    return {
      x: (event.offsetX) * scaleX,
      y: (event.offsetY) * scaleY
    };
  }
};

const onMouseDown = ($event) => {
  sign.value = true;
  manualSignature.value = true;
  const coords = getEventCoordinates($event);
  prevX.value = coords.x;
  prevY.value = coords.y;
};

const onMouseMove = ($event) => {
  if (sign.value) {
    const coords = getEventCoordinates($event);
    draw(prevX.value, prevY.value, coords.x, coords.y);
    prevX.value = coords.x;
    prevY.value = coords.y;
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

const clearCanvas = (canvasRef, signatureRef) => {
  canvasRef.getContext("2d").clearRect(0, 0, canvasRef.width, canvasRef.height);
  if (signatureRef && canvasRef == inputCanvas.value) {
    [inputCanvas1, inputCanvas2, inputCanvas3].forEach((canvas) => {
      const context = canvas.value.getContext("2d");
      context.clearRect(0, 0, canvas.value.width, canvas.value.height);
    });
    signatureRef.value = "";
  } else {
    manualSignature.value = false;
  }
};

const cropCanvas = (canvas) => {
  const ctx = canvas.getContext("2d");
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { width, height, data } = imageData;

  let minX = width, minY = height, maxX = 0, maxY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4;
      const alpha = data[index + 3];
      if (alpha > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  // Calculate the width and height of the cropped area
  const cropWidth = maxX - minX + 1;
  const cropHeight = maxY - minY + 1;

  // Create a new canvas to draw the cropped image
  const croppedCanvas = document.createElement("canvas");
  const croppedCtx = croppedCanvas.getContext("2d");
  croppedCanvas.width = cropWidth;
  croppedCanvas.height = cropHeight;

  // Draw the cropped image onto the new canvas
  croppedCtx.putImageData(
    ctx.getImageData(minX, minY, cropWidth, cropHeight),
    0,
    0
  );

  return croppedCanvas;
};

const signatureCheck = async () => {
  fullNameError.value = "";
  jobTitleError.value = "";
  required.value = false;
  if (props.source === 'insured' && props.provider === 'FIRSTLink') {
    if (!fullName.value.trim()) {
      fullNameError.value = "Full name is required.";
      return false;
    }
    if (!jobTitle.value.trim()) {
      jobTitleError.value = "Job title is required.";
      return false;
    }
  }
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
    }if (
      selectedSignatureOption.value === "typeSignature" &&
      !signature.value.trim()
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
  let canvasRef;

  if (manualSignature.value != false) {
    canvasRef = manualCanvas.value;
  } else {
    canvasRef = { inputCanvas, inputCanvas1, inputCanvas2, inputCanvas3 }[
      selectedCanvas.value
    ].value;
  }

  const croppedCanvas = cropCanvas(canvasRef);
  imgURL = croppedCanvas
      .toDataURL("image/png")
      .replace("image/png", "image/octet-stream");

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

defineExpose({ getSignatureFile, signatureCheck, selectedSignatureOption, fullName, jobTitle});
</script>

<template>
  <div>
    <!-- Show only if source is insured -->
    <div v-if="props.source === 'insured' && props.provider === 'FIRSTLink'" class="mb-3">
      <div class="mb-2">
        <label for="fullName" class="form-label">Full Name</label>
        <input
          type="text"
          id="fullName"
          v-model="fullName"
          class="form-control"
          placeholder="Enter full name"
          required
        />
        <small v-if="fullNameError" class="text-danger">{{ fullNameError }}</small>
      </div>

      <div>
        <label for="jobTitle" class="form-label">Job Title</label>
        <input
          type="text"
          id="jobTitle"
          v-model="jobTitle"
          class="form-control"
          placeholder="Enter job title"
          required
        />
        <small v-if="jobTitleError" class="text-danger">{{ jobTitleError }}</small>
      </div>
    </div>

    <!-- Signature Option Select -->
    <ul
      class="nav nav-tabs signature-tabs mb-2"
      id="signatureTab"
      role="tablist"
    >
      <!-- Signature Exist -->
      <li class="nav-item border-end border-2" v-if="userSignature">
        <a
          class="nav-link"
          :class="{ active: selectedSignatureOption === 'signatureExists' }"
          @click="selectedSignatureOption = 'signatureExists'"
          id="signatureExists-tab"
          data-toggle="tab"
          href="#signatureExists"
          role="tab"
          aria-controls="signatureExists"
          :aria-selected="selectedSignatureOption === 'signatureExists'"
        >
          Saved
        </a>
      </li>
      <li class="nav-item">
        <a
          class="nav-link"
          :class="{ active: selectedSignatureOption === 'drawSignature' }"
          @click="selectedSignatureOption = 'drawSignature'"
          id="drawSignature-tab"
          data-toggle="tab"
          href="#drawSignature"
          role="tab"
          aria-controls="drawSignature"
          :aria-selected="selectedSignatureOption === 'drawSignature'"
        >
          Draw
        </a>
      </li>
      <li class="nav-item">
        <a
          class="nav-link"
          :class="{ active: selectedSignatureOption === 'typeSignature' }"
          @click="selectedSignatureOption = 'typeSignature'"
          id="typeSignature-tab"
          data-toggle="tab"
          href="#typeSignature"
          role="tab"
          aria-controls="typeSignature"
          :aria-selected="selectedSignatureOption === 'typeSignature'"
        >
          Type
        </a>
      </li>
      <!-- make sure that the "Upload" dont appear if the provider is FirstLink from both the agent page(applicationData) as well as the insured page(paymentData) -->
      <li 
        class="nav-item"
        v-if="!(applicationData?.quotes?.[0]?.providerName === 'FIRST Insurance Funding' 
        || paymentData?.provider_name === 'FIRST Insurance Funding')">
        <a
          class="nav-link"
          :class="{ active: selectedSignatureOption === 'uploadSignature' }"
          @click="selectedSignatureOption = 'uploadSignature'"
          id="uploadSignature-tab"
          data-toggle="tab"
          href="#uploadSignature"
          role="tab"
          aria-controls="uploadSignature"
          :aria-selected="selectedSignatureOption === 'uploadSignature'"
        >
          Upload
        </a>
      </li>
    </ul>
    <div
      class="tab-content d-flex justify-content-center"
      id="signatureTabContent"
    >
      <!-- Content for existing signature -->
      <!-- Content for existing signature -->
        <div
          class="tab-pane fade mx-3"
          :class="{
            show: selectedSignatureOption === 'signatureExists',
            active: selectedSignatureOption === 'signatureExists',
          }"
          id="signatureExists"
          role="tabpanel"
          aria-labelledby="signatureExists-tab"
          v-if="userSignature"
          style="width: 100%; height: 100%;"
        >
          <div class="sign-container-exists d-flex justify-content-center align-items-center">
            <img 
              :src="envURL + userSignature" 
              alt="signature" 
              class="signature-img"
            />
          </div>
        </div>
      <!-- Content for drawing signature -->
      <div
        class="tab-pane fade"
        :class="{
          show: selectedSignatureOption === 'drawSignature',
          active: selectedSignatureOption === 'drawSignature',
        }"
        id="drawSignature"
        role="tabpanel"
        aria-labelledby="drawSignature-tab"
      >
        <div class="col d-flex flex-column align-items-center">
          <canvas
            id="manualCanvas"
            ref="manualCanvas" 
            @mousedown.prevent="onMouseDown"
            @mousemove.prevent="onMouseMove"
            @mouseup="sign = false"
            @mouseout="sign = false"
            @touchstart.prevent="onMouseDown"
            @touchmove.prevent="onMouseMove"
            @touchend="sign = false"
            style="width: 100%; height: 100%;"
          />
          <button
            class="btn clear-sign-btn text-primary border-0"
            @click="clearCanvas(manualCanvas, manualSignature)"
          >
            Clear signature
          </button>
        </div>
      </div>
      <!-- Content for typing signature -->
      <div
        class="tab-pane fade w-70"
        :class="{
          show: selectedSignatureOption === 'typeSignature',
          active: selectedSignatureOption === 'typeSignature',
        }"
        id="typeSignature"
        role="tabpanel"
        aria-labelledby="typeSignature-tab"
      >
        <div class="inputTypeSignature mt-3">
          <input
            autocomplete="off"
            type="text"
            class="form-control"
            id="signature"
            ref="inputSignature"
            v-model="signature"
            @input="addSignature"
          />
        </div>
        <div class="d-flex flex-column align-items-center mb-5">
          <button
            class="btn clear-sign-btn text-primary border-0 my-3"
            @click="clearCanvas(inputCanvas, inputSignature)"
          >
            Clear signature
          </button>
          <div class="row">
            <div :class="['border d-flex gap-3', small ? 'col-md-12' : 'col-md-6']">
              <input
                type="radio"
                id="canvas0"
                value="inputCanvas"
                name="canvas-radio"
                v-model="selectedCanvas"
                selected
              />
              <canvas
                ref="inputCanvas"
                class="input-canvas"
                width="300"
                height="50"
              />
            </div>
            <div :class="['border d-flex gap-3', small ? 'col-md-12' : 'col-md-6']">
              <input
                type="radio"
                id="canvas1"
                value="inputCanvas1"
                name="canvas-radio"
                v-model="selectedCanvas"
              />
              <canvas
                ref="inputCanvas1"
                class="input-canvas"
                width="300"
                height="50"
              />
            </div>
          </div>
          <div class="row">
            <div :class="['border d-flex gap-3', small ? 'col-md-12' : 'col-md-6']">
              <input
                type="radio"
                id="canvas2"
                value="inputCanvas2"
                name="canvas-radio"
                v-model="selectedCanvas"
              />
              <canvas
                ref="inputCanvas2"
                class="input-canvas"
                width="300"
                height="50"
              />
            </div>
            <div :class="['border d-flex gap-3', small ? 'col-md-12' : 'col-md-6']">
              <input
                type="radio"
                id="canvas3"
                value="inputCanvas3"
                name="canvas-radio"
                v-model="selectedCanvas"
              />
              <canvas
                ref="inputCanvas3"
                class="input-canvas"
                width="300"
                height="50"
              />
            </div>
          </div>
        </div>
      </div>
      <!-- Content for uploading signature -->
      <div
        class="tab-pane fade"
        :class="{
          show: selectedSignatureOption === 'uploadSignature',
          active: selectedSignatureOption === 'uploadSignature',
        }"
        id="uploadSignature"
        role="tabpanel"
        aria-labelledby="uploadSignature-tab"
        style="width: 100%; height: 100%;"
      >
        <div
          class="sign-container d-flex justify-content-center align-items-center p-3 my-2"
          style="width: 100%; height: 100%;"
        >
          <input
            type="file"
            ref="fileInput"
            @change="onFileUpload"
            class="d-none"
            style="width: 100%; height: 100%;"
          />
          <button
            @click="() => $refs.fileInput.click()"
            class="btn btn-sm btn-secondary"
          >
            Select image
          </button>
        </div>
      </div>
      <h6 class="mt-2 text-danger" v-if="required">Signature is Required</h6>
    </div>
  </div>
</template>

<style scoped>
.sign-container-exists {
  border: 1px dashed black;
  width: 300px;   
  height: 150px;  
  margin: 30px auto; 
  display: flex;
  align-items: center;   
  justify-content: center;
}

.signature-img {
  max-width: 80%;
  max-height: 80%;
  object-fit: contain;
}


.signature-tabs .nav-link {
  color: black;
  border: none;
}

.signature-tabs .nav-link.active {
  color: #007bff;
  border: none;
  border-bottom: #007bff solid 1px;
}

.sign-container {
  border: 1px dashed black;
  width: 500px;
  height: 300px;
  margin: 30px 0px;
}
#typeSignature{
  border: 1px dashed black;
  padding: 2rem;
  margin-top: 20px;
}
canvas {
  background-color: white;
  margin: 10px 0px;
}
canvas#manualCanvas {
  border: 1px dashed black;
  cursor: pointer;
  margin: 30px 0px;
}
.inputTypeSignature {
  max-width: 100%;
}

@media screen and (max-width: 600px) {
  .sign-container {
    width: 250px;
    height: 150px;
  }
  canvas#manualCanvas {
    width: 250px;
  }
  canvas.input-canvas {
    max-width: 80%;
  }
}

@media screen and (min-width: 768px) and (max-width: 992px) {
  canvas.input-canvas {
    width: 250px;
  }
  
}
</style>
