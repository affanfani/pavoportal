<!-- @format -->

<script setup>
import UsersCreate from "@/components/Users/UsersCreate.vue";
import { useUserStore } from "@/stores/userStore";
import { useAuthStore } from "@/stores/authStore";
import { computed, onBeforeMount } from "vue";

// Loading Stores
const userStore = useUserStore();
const authStore = useAuthStore();

// get User Email
const userEmail = authStore.getAuthUser.email;
// get User Admin Status
const userIsAdmin = authStore.getIsAdmin;

// Get All Users
const users = computed(() => userStore.getAllUsers);

// Handle admin change
const handleUpdateUser = (user) => {
  userStore.updateUser(user);
};

// When loading component Run :
onBeforeMount(async () => {
  userStore.getUsers();
});
</script>

<template>
  <div class="card my-5 boxShadow cardPavo">
    <h5 class="card-header">Users</h5>
    <div class="card-body" v-if="users">
      <div><UsersCreate /></div>
      <table class="table">
        <thead>
          <tr>
            <th scope="col">User</th>
            <th scope="col">Email</th>
            <th scope="col">Admin</th>
            <th scope="col">Active</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(user, index) in users" :key="index">
            <td>{{ user.name }}</td>
            <td>{{ user.email }}</td>
            <td>
              <div class="form-check form-switch">
                <input
                  :disabled="!userIsAdmin || user.email === userEmail"
                  class="form-check-input"
                  type="checkbox"
                  role="switch"
                  v-model="user.isAdmin"
                  @change="handleUpdateUser(user)"
                />
              </div>
            </td>
            <td>
              <div class="form-check form-switch">
                <input
                  :disabled="!userIsAdmin || user.email === userEmail"
                  class="form-check-input"
                  type="checkbox"
                  role="switch"
                  v-model="user.isApproved"
                  @change="handleUpdateUser(user)"
                />
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
table thead th {
  font-size: 13px;
  font-weight: 500;
  color: #006269 !important;
}
table tbody {
  font-size: 12px;
}
</style>
