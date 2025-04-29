<!-- @format -->
<script setup>
import UsaStates from "@/assets/json/US-states.json";
import { computed, ref, watch, nextTick } from "vue";
import { useApplicationStore } from "@/stores/applicationStore";
import { getAddress } from "../../utils/addressAutocomplete";
import { Form, Field, ErrorMessage } from "vee-validate";
import * as yup from "yup";

// Loading Stores
const applicationStore = useApplicationStore();

// Get application data
const currentApplication = computed(
  () => applicationStore.getCurrentApplicationData
);

// GPlaces Autocomplete
const insuredAddressAutocomplete = ref("");
const insuredAddressCity = ref("");
const insuredAddressState = ref("");
const insuredAddressZip = ref("");

// validation and Form schema
const validationSchema = yup.object({
  contact: yup.object({
    name: yup.string().required().label("Name"),
    phone: yup.string().required().label("Phone"),
    email: yup.string().email().required().label("Email"),
  }),
  address: yup.object({
    address1: yup.string().required("Required"),
    city: yup.string().required("Required"),
    state: yup.string().required("Required"),
    zip: yup.string().required("Required"),
  }),
});

// Phone Number Formatter
const rawPhoneNumber = ref("");
const formattedPhoneNumber = computed({
  get: () => {
    const digitsOnly = rawPhoneNumber.value.replace(/\D/g, "");
    if (digitsOnly.length >= 10) {
      const areaCode = digitsOnly.slice(0, 3);
      const firstPart = digitsOnly.slice(3, 6);
      const secondPart = digitsOnly.slice(6, 10);
      return `(${areaCode}) ${firstPart} ${secondPart}`;
    } else {
      return digitsOnly;
    }
  },
  set: (newValue) => {
    rawPhoneNumber.value = newValue;
  },
});
const handlePhonePaste = (event) => {
  event.preventDefault();

  const pastedText = event.clipboardData.getData("text");
  const digitsOnly = pastedText.replace(/\D/g, "").slice(0, 10);

  // Format the number
  let formatted = digitsOnly;
  if (digitsOnly.length === 10) {
    const areaCode = digitsOnly.slice(0, 3);
    const firstPart = digitsOnly.slice(3, 6);
    const secondPart = digitsOnly.slice(6, 10);
    formatted = `(${areaCode}) ${firstPart} ${secondPart}`;
  }

  // Update the input UI
  rawPhoneNumber.value = digitsOnly;

  // Inject the formatted value into the actual field
  const input = event.target;
  input.value = formatted;
  input.dispatchEvent(new Event("input", { bubbles: true }));
};

watch(currentApplication, () => {
  rawPhoneNumber.value = currentApplication.value.insured.contact.phone;
});

// Open policyInfo on submit
const openPolicyInfo = () => {
  var policyInfoBtn = document.getElementById("policyInfoBtn");
  policyInfoBtn.click();
};

// Gets form data son submit and post
const onSubmit = (formData) => {
  // Adding Name to insured as Business name
  formData.name = formData.contact.name;
  // Save insured information
  applicationStore.saveInsuredData(formData);
  // after validations and submit open the next option
  openPolicyInfo();
};

// Watch for changes in currentApplication and update address fields accordingly
watch(currentApplication, (newValue) => {
  if (newValue && newValue.insured && newValue.insured.address) {
    nextTick(() => {
      insuredAddressAutocomplete.value = newValue.insured.address.address1;
      insuredAddressCity.value = newValue.insured.address.city;
      insuredAddressState.value = newValue.insured.address.state;
      insuredAddressZip.value = newValue.insured.address.zip;

      getAddress(insuredAddressAutocomplete, insuredAddressCity, insuredAddressState, insuredAddressZip, "insuredAddressAutocomplete");
    });
  }
}, { immediate: true });

</script>

<template>
  <div>
    <Form @submit="onSubmit" :validation-schema="validationSchema">
      <div class="row" v-if="currentApplication.insured.contact">
        <!-- Insured Full Name -->
        <div class="col-lg-4">
          <div class="form-floating mb-3">
            <Field
              :value="currentApplication.insured.contact.name"
              name="contact.name"
              class="form-control"
              id="insuredName"
              placeholder
            />
            <label for="insuredName">Insured Name</label>
            <ErrorMessage class="text-danger" name="contact.name" />
          </div>
        </div>

        <!-- Insured Email -->
        <div class="col-lg-4">
          <div class="form-floating mb-3">
            <Field
              :value="currentApplication.insured.contact.email"
              name="contact.email"
              class="form-control"
              id="insuredEmail"
              placeholder
            />
            <label for="insuredEmail">Insured Email</label>
            <ErrorMessage class="text-danger" name="contact.email" />
          </div>
        </div>

        <!-- Insured Phone Number -->
        <div class="col-lg-4">
          <div class="form-floating mb-3">
            <Field
              @input="formattedPhoneNumber = $event.target.value"
              @paste="handlePhonePaste"
              :value="
                currentApplication.insured.contact
                  ? currentApplication.insured.contact.phone
                  : formattedPhoneNumber
              "
              v-model="formattedPhoneNumber"
              name="contact.phone"
              class="form-control"
              id="insuredPhoneNumber"
              maxlength="10"
              placeholder
            />
            <label for="insuredPhoneNumber">Insured Phone Number</label>
            <ErrorMessage class="text-danger" name="contact.phone" />
          </div>
        </div>

        <!-- Insured Address1 -->
        <div class="col-lg-4">
          <div class="form-floating mb-3">
            <Field
              :value="insuredAddressAutocomplete"
              name="address.address1"
              class="form-control"
              id="insuredAddressAutocomplete"
              placeholder
              v-model="insuredAddressAutocomplete"
            />
            <label for="insuredAddressAutocomplete">Address</label>
            <ErrorMessage class="text-danger" name="address.address1" />
          </div>
        </div>

        <!-- Insured Address City -->
        <div class="col-lg-4">
          <div class="form-floating mb-3">
            <Field
              :value="insuredAddressCity"
              name="address.city"
              class="form-control"
              id="insuredAddressCity"
              v-model="insuredAddressCity"
              placeholder
            />
            <label for="insuredAddressCity">City</label>
            <ErrorMessage class="text-danger" name="address.city" />
          </div>
        </div>

        <!-- Insured Address State -->
        <div class="col-sm-6 col-lg-2">
          <div class="form-floating mb-3">
            <Field
              :value="insuredAddressState"
              name="address.state"
              as="select"
              class="form-select"
              id="insuredAddressState"
              v-model="insuredAddressState"
            >
              <option
                v-for="(state, key) in UsaStates"
                :key="key"
                :value="state.value"
              >
                {{ state.text }}
              </option>
            </Field>
            <label for="insuredAddressState">State</label>
            <ErrorMessage class="text-danger" name="address.state" />
          </div>
        </div>

        <!-- Insured Address Zip -->
        <div class="col-sm-6 col-lg-2">
          <div class="form-floating mb-3">
            <Field
              :value="insuredAddressZip"
              name="address.zip"
              class="form-control"
              id="insuredAddressZip"
              placeholder
              v-model="insuredAddressZip"
            />
            <label for="insuredAddressZip">Zipcode</label>
            <ErrorMessage class="text-danger" name="address.zip" />
          </div>
        </div>
        <!-- Submit button -->
        <div class="col text-center">
          <button
            type="submit"
            id="submitApplicationInsured"
            class="btn btn-primary mt-2"
          >
            Continue <i class="bi bi-arrow-bar-down"></i>
          </button>
        </div>
      </div>
    </Form>
  </div>
</template>
