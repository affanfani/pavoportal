<!-- @format -->

<script setup>
import { useAuthStore } from "@/stores/authStore";
import pavoAstronauts202 from "@/assets/img/pavo_astronauts202.png";
import { computed, ref } from "vue";

const authStore = useAuthStore();

// Gets the email used from the store
const loginSignupEmail = computed(() => authStore.getLoginSignupEmail);

const resendLinkBtnText = ref("Resend Magic Link");
// handle resend magic link
const handleResendMagicLink = async () => {
  // change text to sending and send to store
  resendLinkBtnText.value = "Sending";
  const sentMagicLink = await authStore.resendMagicLink();

  // await store response if is true then sent else something wrong
  sentMagicLink
    ? (resendLinkBtnText.value = "Sent")
    : (resendLinkBtnText.value = "Somthing went wrong");

  // change text back to resend after 10 seconds
  setTimeout(() => {
    resendLinkBtnText.value = "Resend Magic Link";
  }, 10000);
};

// handle Signout
const handleSignOut = () => {
  authStore.signOutUser();
};
</script>

<template>
  <div class="magicLink">
    <!-- Magic link Image -->
    <img class="img-fluid" :src="pavoAstronauts202" alt="" />

    <!-- Magic Link Message -->
    <div class="my-5 text-center">
      <h4>Magic link sent!</h4>
      <p>
        Check <span class="emailSent">{{ loginSignupEmail }}</span> to sign in.
      </p>
    </div>

    <!-- Resend -->
    <div class="my-4 text-center">
      <h5>Don't see your magic link?</h5>
      <!-- Resend Magic Link -->
      <button @click="handleResendMagicLink()" class="btn btn-link w-100">
        {{ resendLinkBtnText }}
      </button>
    </div>

    <!-- SignOut -->
    <div class="my-4 text-center">
      <!-- Submit button -->
      <button @click="handleSignOut()" class="btn btn-link w-100">
        <i class="bi bi-box-arrow-left"></i>
        Back to Sign In
      </button>
    </div>
  </div>
</template>

<style scoped>
.emailSent {
  font-size: 15px;
  font-weight: 500;
  color: #006269 !important;
}
</style>
