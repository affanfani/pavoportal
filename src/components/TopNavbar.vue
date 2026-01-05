<script setup>
import router from "@/router";
import { computed } from "vue";
import { useAuthStore } from "@/stores/authStore";
import PavoLogo from "@/assets/img/pavo_logo.png";
import { filloutFormStore } from '@/stores/serviceStore';

// Loading Stores
const authStore = useAuthStore();
const formStore = filloutFormStore();

// Variables to validate if user is logged in and account exists
const authToken = computed(() => authStore.getAuthToken);
const accountExists = computed(() => authStore.getAccountExists);
const isApproved = computed(() => authStore.getIsApproved);
const isAdmin = computed(() => authStore.getIsAdmin);

// get Username
const userName = computed(() => authStore.getAuthUser.name);
const userEmail = computed(() => authStore.getAuthUser.email);

// handle Go to Dashboard
const handleGoToDashboard = () => {
  router.push({ name: "dashboard" });
};
// handle Go to Applications
const handleGoToApplications = () => {
  router.push({ name: "applicationsall" });
};
// handle Go to Applications
const handleGoToPayments = () => {
  router.push({ name: "paymentsall" });
};
// handle Go to Applications
const handleGoToUsers = () => {
  router.push({ name: "usersall" });
};

const handleGoToLedger = () => {
  router.push({ name: "ledgersall" });
};

// handle Signout
const handleSignOut = () => {
  authStore.signOutUser();
};

// When Clicking New Quote
const handleNewQuote = () => {
  router.push({ name: "applicationcreate" });
};

const handleMakePayment = () => {
  router.push({ name: "makePayment" });
}

const handleAssistance = () => {
  router.push({ name: "service" });
  formStore.refreshForm();
}

</script>

<template>
  <div v-if="authToken && accountExists && isApproved">
    <nav class="navbar navbar-expand-lg bg-body-tertiary">
      <div class="container">
        <!-- Logo -->
        <img
          @click="handleGoToApplications()"
          class="navbar-brand"
          width="140px"
          :src="PavoLogo"
        />

        <!-- Mobile Button -->
        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarSupportedContent"
          aria-controls="navbarSupportedContent"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <!-- Navbar Content -->
        <div class="collapse navbar-collapse" id="navbarSupportedContent">
          <!-- Menu Links and options -->
          <ul class="navbar-nav me-auto mb-2 mb-lg-0">
            <li class="nav-item">
              <button
                @click="handleGoToDashboard()"
                class="nav-link active"
                aria-current="page"
              >
                Dashboard
              </button>
            </li>
            <li class="nav-item">
              <button
                @click="handleGoToApplications()"
                class="nav-link active"
                aria-current="page"
              >
                Applications
              </button>
            </li>
            <li v-if="userEmail && userEmail.includes('@pavoinsure.com')" class="nav-item">
              <button @click="handleGoToPayments()" class="nav-link active" aria-current="page">
                Payments
              </button>
            </li>
            <li class="nav-item" v-if="isAdmin">
              <button
                @click="handleGoToUsers()"
                class="nav-link active"
                aria-current="page"
              >
                Users
              </button>
            </li>

            <li class="nav-item" v-if="isAdmin">
              <button
                @click="handleGoToLedger()"
                class="nav-link active"
                aria-current="page"
              >
                Ledger
              </button>
            </li>
          </ul>

          <!-- Search option -->
          <!-- <form class="d-flex me-4" role="search">
          <input
            class="form-control me-2"
            type="search"
            placeholder="Search"
            aria-label="Search"
          />
          <button class="btn btn-outline-success" type="submit">Search</button>
        </form> -->

          <!-- Profile  -->
          <div class="d-flex">
            <ul class="navbar-nav me-auto mb-2 mb-lg-0">
              <li v-if="userEmail && userEmail.includes('@pavoinsure.com')" class="nav-item">
                <button @click="handleMakePayment" class="btn btn-outline-dark btn-outline-dark-text me-4 mb-2 mb-lg-0">
                  Make Payment
                </button>
              </li>
              <li class="nav-item">
                <button @click="handleAssistance" class="btn btn-assistance me-4">
                  Get Assistance
                </button>
              </li>
              <!--<li class="nav-item">
                <button @click="handleNewQuote" class="btn btn-info me-4">
                  Start New Quote
                </button>
              </li>-->
              <li class="nav-item dropdown">
                <a
                  class="nav-link dropdown-toggle"
                  href="#"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <!-- USER Circle 1st Email letter -->
                  {{ userName }}
                </a>
                <ul class="dropdown-menu">
                  <li>
                    <hr class="dropdown-divider" />
                  </li>
                  <li class="dropdown-item clickable" @click="handleSignOut()">
                    Sign Out
                  </li>
                </ul>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </nav>
  </div>
</template>