<!-- @format -->

<script setup>
import { useUserStore } from "@/stores/userStore";
import { computed, onBeforeMount } from "vue";

const userStore = useUserStore();

// Get Applications
const users = computed(() => userStore.getAllUsers);

// When loading component Run :
onBeforeMount(async () => {
  userStore.getUsers();
});
</script>

<template>
  <div class="card my-5 boxShadow cardPavo">
    <h5 class="card-header">Users</h5>
    <div class="card-body">
      <table class="table" v-if="users.length">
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
                  class="form-check-input"
                  type="checkbox"
                  role="switch"
                  id="flexSwitchCheckChecked"
                  :checked="user.isAdmin"
                />
              </div>
            </td>
            <td>
              <div class="form-check form-switch">
                <input
                  class="form-check-input"
                  type="checkbox"
                  role="switch"
                  id="flexSwitchCheckChecked"
                  :checked="user.isActive"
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
