<script setup>
import { useAuthStore } from "@/stores/authStore";
import { Form, Field, ErrorMessage } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import * as zod from "zod";

const authStore = useAuthStore();

// validation scheme using Zod
const validationSchema = toTypedSchema(
  zod.object({
    email: zod.string().min(6).email(),
  })
);

const handleFakeNotInvited = () => {
  authStore.fakeNotInvited();
};

const handleFakeLogin = () => {
  authStore.fakeLogin();
};

// handle the Form Submit
const onSubmit = (loginValues) => {
  authStore.sendMagicLink(loginValues.email);
};
</script>

<template>
  <div class="loginBox">
    <!-- Welcome Text -->
    <h1 class="text-center">
      Welcome to the <br />
      Pavo Marketplace!
    </h1>

    <Form @submit="onSubmit" :validation-schema="validationSchema">
      <!-- Email field -->
      <div class="my-4">
        <label for="email" class="form-label">Agent Email</label>
        <Field
          id="email"
          name="email"
          type="email"
          class="form-control"
          placeholder="you@company.com"
          autocomplete="off"
        />
        <small class="text-danger">
          <ErrorMessage name="email" />
        </small>
      </div>

      <!-- Submit button -->
      <button type="submit" class="btn btn-primary w-100">
        Sign In / Sign Up
      </button>
    </Form>

    <button class="mt-5 btn btn-primary w-100" @click="handleFakeLogin()">
      Fake login
    </button>
    <button class="mt-5 btn btn-primary w-100" @click="handleFakeNotInvited()">
      Fake Not Invited
    </button>
  </div>
</template>
