<script setup>
import SideBar from "@/components/SideBar.vue";
import NotYetApproved from '@/components/NotYetApproved.vue'
</script>

<template>
  <div class="container-fluid">
    <div class="row flex-nowrap">
      <SideBar />
      <div class="col p-3">
        <NotYetApproved />
      </div>
    </div>
  </div>
</template>
