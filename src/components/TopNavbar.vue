<script setup>
import { useAuthStore } from "@/stores/authStore";
import PavoLogo from "@/assets/img/pavo_logo.png";

const authStore = useAuthStore();

// handle Signout
const handleSignOut = () => {
  authStore.signOutUser();
};
</script>

<template>
  <nav class="navbar navbar-expand-lg bg-body-tertiary">
    <div class="container">
      <!-- Logo -->
      <img class="navbar-brand" width="140px" :src="PavoLogo" />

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
            <button @click="" class="nav-link active" aria-current="page">
              Dashboard
            </button>
          </li>
          <li class="nav-item">
            <a class="nav-link" href="#">Applications</a>
          </li>
          <li class="nav-item">
            <a class="nav-link" href="#">Users</a>
          </li>
        </ul>
        <!-- Search option -->
        <form class="d-flex" role="search">
          <input
            class="form-control me-2"
            type="search"
            placeholder="Search"
            aria-label="Search"
          />
          <button class="btn btn-outline-success" type="submit">Search</button>
        </form>
        <!-- User  -->
        <div class="ms-5">profile</div>
      </div>
    </div>
  </nav>
</template>

<style lang="css" scoped></style>
