<!-- @format -->

<script setup>
import { ref } from "vue";
import { useAuthStore } from "@/stores/authStore";
import { useUserStore } from "@/stores/userStore";
import { Form, Field, ErrorMessage } from "vee-validate";
import * as yup from "yup";

// Loading Stores
const authStore = useAuthStore();
const userStore = useUserStore();

// get User Email
const userIsAdmin = authStore.getIsAdmin;

const disableForm = ref(false);
const addUserTxt = ref("Add User");

// validation scheme
const validationSchema = yup.object({
  name: yup.string().required().label("Name"),
  email: yup.string().required().email().label("Email"),
});

// handle the Form Submit
const onSubmit = async (formData, { resetForm }) => {
  // disable form when submit
  disableForm.value = true;
  // change the button text
  addUserTxt.value = "Adding User..";
  // add user in userstore
  await userStore.createUser(formData);
  // enable the form and change the button text
  disableForm.value = false;
  addUserTxt.value = "Add User";
  // Reset the form fields
  resetForm();
  // Refresh the users list
  userStore.getUsers();
};
</script>

<template>
  <div class="userCreateForm" v-if="userIsAdmin">
    <Form
      class="row row-cols-lg-auto g-3 align-items-center"
      @submit="onSubmit"
      :validation-schema="validationSchema"
    >
      <!-- Agent Full Name -->
      <div class="col-lg-5">
        <div class="form-floating mb-5">
          <Field
            label="Agent Name"
            name="name"
            class="form-control"
            id="userAgentName"
            :disabled="disableForm"
            placeholder
          />
          <label for="userAgentName">Agent Full Name</label>
          <ErrorMessage class="text-danger positionAbsolute" name="name" />
        </div>
      </div>

      <!-- Agent Email-->
      <div class="col-lg-5">
        <div class="form-floating mb-5">
          <Field
            name="email"
            class="form-control"
            id="userAgentEmail"
            :disabled="disableForm"
            placeholder
          />
          <label for="userAgentEmail">Agent Email</label>
          <ErrorMessage class="text-danger positionAbsolute" name="email" />
        </div>
      </div>

      <div class="col-lg-2">
        <div class="form-floating mb-5">
          <!-- Submit button -->
          <button
            type="submit"
            class="btn btn-primary btnAddUser float-end"
            :disabled="disableForm"
          >
            {{ addUserTxt }}
          </button>
        </div>
      </div>
    </Form>
  </div>
</template>

<style scoped>
.btnAddUser {
  margin-top: -15px;
}
</style>
