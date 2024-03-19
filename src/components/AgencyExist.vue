<script setup>
import router from '@/router'
import { useAuthStore } from '@/stores/authStore'

const authStore = useAuthStore()

// handle Signout 
const handleCreateAgency = () => {
  router.push({ name: 'createagency' })
}

// handle Signout 
const handleSignOut = () => {
  authStore.signOutUser()
}
</script>


<template>
  <div class="agency">

    <!-- Not Yet Invited Message -->
    <div class="my-5 text-center">
      <h4>Your Agency already has an account on Pavo</h4>
      <p>
        Please reach out to your admin to get invited to an account.<br>

      </p>
    </div>

    <!-- Create New Pavo Agency Account -->
    <div class="my-4 text-center">
      <p>Click bellow if you'd like to create an account for your agency.</p>
      <button @click="handleCreateAgency()" class="btn btn-primary w-100">
        Create New Pavo Agency Account
      </button>
    </div>

    <!-- SignOut -->
    <div class="my-4 text-center">
      <!-- Submit button -->
      <button @click="handleSignOut()" class="btn btn-link w-100">
        <i class="bi bi-box-arrow-left"></i>
        Sign Out
      </button>
    </div>

  </div>
</template>

<style scoped>
.agency {
  max-width: 460px;
  margin: auto;
  min-height: 500px;
}
</style>
