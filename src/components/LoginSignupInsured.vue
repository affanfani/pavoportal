<script setup>
import { ref, computed, watch } from "vue";
import { useAuthStore } from "@/stores/authStore";
import googleIcon from "@/assets/img/google_icon.png";
import { Form, Field, ErrorMessage } from "vee-validate";
import * as yup from "yup";

const authStore = useAuthStore();
const disableForm = ref(false);
const signinBtnText = ref("Sign In / Sign Up");
const googleSSOBtnText = ref("Continue with Google");

// Correcting the logic: notFoundInsuredUser should be true when user is NOT found
const notFoundInsuredUser = computed(() => !authStore.getInsuredUserExist);

// Validation schema
const validationSchema = yup.object({
  email: yup.string().required().email().label("Email"),
});

// Watch for changes and update button text
watch(notFoundInsuredUser, (newValue) => {
  disableForm.value = false;
  signinBtnText.value = newValue ? "Sign In / Sign Up" : "Sign In / Sign Up";
}, { immediate: true });

// Google SSO login
const googleSSO = () => {
  disableForm.value = true;
  googleSSOBtnText.value = "Google is connecting ..";
  authStore.loginGoogleSSO();
};

// Handle form submission
const onSubmit = (loginValues) => {
  disableForm.value = true;
  signinBtnText.value = "Sending..";
  authStore.sendMagicLinkInsured(loginValues.email.toLowerCase());
};
</script>

<template>
  <div class="loginBox">
    <!-- Welcome Text -->
    <h1 class="text-center">
      Welcome to the <br />
      Pavo Marketplace!
    </h1>

    <!-- Display message if the user is not found -->
    <h6 v-if="notFoundInsuredUser" class="text-danger">
      There is no Application associated to the email address provided.
    </h6>

    <Form @submit="onSubmit" :validation-schema="validationSchema">
      <!-- Email field -->
      <div class="my-4">
        <label for="email" class="form-label">Insured Email</label>
        <Field
          id="email"
          name="email"
          type="email"
          class="form-control"
          placeholder="example@email.com"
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

    <!-- Or Google SSO -->
    <div class="my-3">
      <div class="text-center mb-3">or</div>
      <button
        type="button"
        class="btn btn-light w-100"
        :disabled="disableForm"
        @click="googleSSO()"
      >
        <img :src="googleIcon" width="25" alt="Google Icon" class="me-3" />
        {{ googleSSOBtnText }}
      </button>
    </div>
  </div>
</template>
