<script setup>
import { ref } from "vue";
import { useAuthStore } from "@/stores/authStore";
import { Form, Field, ErrorMessage } from "vee-validate";
import * as yup from "yup";

const authStore = useAuthStore();

// disable form when submit
const disableForm = ref(false);
const signinBtnText = ref("Sign In / Sign Up");

// validation scheme
const validationSchema = yup.object({
  email: yup.string().required().email().label("Email"),
});

// handle the Form Submit
const onSubmit = (loginValues) => {
  disableForm.value = true;
  signinBtnText.value = "Sending..";
  authStore.sendMagicLink(loginValues.email.toLowerCase());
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
          autocorrect="off"
          autocapitalize="none"
          :disabled="disableForm"
        />
        <small class="text-danger">
          <ErrorMessage name="email" />
        </small>
      </div>

      <!-- Submit button -->
      <button
        :disabled="disableForm"
        type="submit"
        class="btn btn-primary w-100"
      >
        {{ signinBtnText }}
      </button>
    </Form>
  </div>
</template>
