<script setup>
import { useAuthStore } from '../../stores/authStore'
import magicLinkImg from '../../assets/img/magic_link.png'
import { computed } from 'vue'

const authStore = useAuthStore()

// Gets the email used from the store
const loginSignupEmail = computed(() => authStore.getLoginSignupEmail)

// handle resend magic link
const handleResendMagicLink = () => {
  authStore.sendMagicLink(loginSignupEmail)
}

// handle Signout 
const handleSignOut = () => {
  authStore.signOutUser()
}
</script>


<template>
  <div class="magicLink">
    <!-- Magic link Image -->
    <img class="img-fluid" :src=magicLinkImg alt="">

    <!-- Magic Link Message -->
    <div class="my-5 text-center">
      <h4>Magic link sent!</h4>
      <p>Check <b>{{ loginSignupEmail }}</b> to sign in.</p>
    </div>

    <!-- Resend -->
    <div class="my-4 text-center">
      <h5>Don’t see your magic link?</h5>
      <!-- Resend Magic Link -->
      <button @click="handleResendMagicLink()" class="btn btn-link w-100">
        Resend Magic Link
      </button>
    </div>

    <!-- SignOut -->
    <div class="my-4 text-center">
      <!-- Submit button -->
      <button @click="handleSignOut()" class="btn btn-link w-100">
        <i class="bi bi-box-arrow-left"></i>
        Signout
      </button>
    </div>

  </div>
</template>

<style scoped>
.magicLink {
  max-width: 380px;
  margin: auto;
  min-height: 500px;
}
</style>
