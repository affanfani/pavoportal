<!-- @format -->

<script setup>
import { onMounted } from "vue";

const props = defineProps(["applicationUID"]);

const handleLoadIframe = () => {
  let iFrame = document.querySelector("#pavoIframe");
  let iFrameRequest = {
    "https://portal.sub.embed.pavoinsure.com/applicationUID":
      props.applicationUID,
    application_uid: props.applicationUID,
    access_token: import.meta.env.VITE_IFRAME_ACCESS,
  };

  iFrame.contentWindow.postMessage(
    iFrameRequest,
    "https://portal.sub.embed.pavoinsure.com/"
  );
};
</script>

<template>
  <div>
    <!-- Button trigger modal -->
    <button
      @click="handleLoadIframe()"
      type="button"
      class="btn btn-info btn-sm"
      data-bs-toggle="modal"
      data-bs-target="#seeQuotesModal"
    >
      See Quotes
    </button>

    <!-- Modal -->
    <div
      class="modal fade"
      id="seeQuotesModal"
      tabindex="-1"
      aria-labelledby="seeQuotesModalLabel"
      aria-hidden="true"
    >
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h1 class="modal-title fs-5" id="seeQuotesModalLabel">
              Policy Quotes
            </h1>
            <button
              type="button"
              class="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"
            ></button>
          </div>
          <div class="modal-body">
            <iframe
              id="pavoIframe"
              src="https://portal.sub.embed.pavoinsure.com/"
              width="100%"
              height="800"
            ></iframe>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
