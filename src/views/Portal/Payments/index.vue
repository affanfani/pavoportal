<script setup>
import { useAuthStore } from "@/stores/authStore";
import { computed } from "vue";
import NotYetApproved from "@/components/NotYetApproved.vue";
import AllPayments from "@/components/PaymentRequests/AllPayments.vue";

const authStore = useAuthStore();

const isApproved = computed(() => authStore.getIsApproved);
</script>

<template>
    <div class="container">
        <NotYetApproved v-if="!isApproved" />
        <div class="main-container" v-else>
            <AllPayments />
        </div>
    </div>
</template>
