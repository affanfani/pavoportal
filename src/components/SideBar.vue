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
  <div class="col-auto col-md-3 col-xl-2 px-sm-2 px-0 bg-light">
    <div
      class="d-flex flex-column align-items-center align-items-sm-start px-3 pt-2 text-dark min-vh-100"
    >
      <a
        href="/"
        class="d-flex align-items-center pb-3 mb-md-0 me-md-auto text-dark text-decoration-none p-3"
      >
        <span class="fs-5 d-none d-sm-inline">
          <img class="img-fluid" :src="PavoLogo" alt=""
        /></span>
      </a>

      <ul
        class="mt-4 nav nav-pills flex-column mb-sm-auto mb-0 align-items-center align-items-sm-start"
        id="menu"
      >
        <li class="nav-link align-middle text-dark mb-2 clickable">
          <i class="fs-4 bi-house"></i>
          <span class="ms-1 d-none d-sm-inline">Home</span>
        </li>

        <li class="nav-link align-middle text-dark mb-2 clickable">
          <i class="fs-4 bi-table"></i>
          <span class="ms-1 d-none d-sm-inline">Option1</span>
        </li>

        <li class="nav-link align-middle text-dark mb-2 clickable">
          <i class="fs-4 bi-people"></i>
          <span class="ms-1 d-none d-sm-inline">Option2</span>
        </li>
      </ul>
      <hr />
      <div class="dropdown pb-4">
        <a
          href="#"
          class="d-flex align-items-center text-dark text-decoration-none dropdown-toggle"
          id="dropdownUser1"
          data-bs-toggle="dropdown"
          aria-expanded="false"
        >
          <img
            :src="PavoLogo"
            alt="hugenerd"
            width="30"
            height="30"
            class="rounded-circle"
          />
          <span class="d-none d-sm-inline mx-1">Agent Email</span>
        </a>
        <ul class="dropdown-menu dropdown-menu-dark text-small shadow">
          <li class="dropdown-item">Settings</li>
          <li class="dropdown-item">Profile</li>
          <li>
            <hr class="dropdown-divider" />
          </li>
          <li @click="handleSignOut()" class="dropdown-item clickable">
            Sign out
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style lang="css" scoped></style>
