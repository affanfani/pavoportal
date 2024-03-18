<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/authStore'
import PavoLogo from '@/assets/img/pavo_logo.png'
import NotYetInvited from '@/components/NotYetInvited.vue';


const authStore = useAuthStore()

</script>

<template>
  <div class="agencyView">
    <div class="container">
      <div class="row mt-5">
        <div class="col text-center">
          <img :src=PavoLogo width="200" alt="">
        </div>
      </div>
      <div class="row">
        <div class="col my-5">
          <NotYetInvited />
        </div>
      </div>
    </div>
  </div>
</template>
