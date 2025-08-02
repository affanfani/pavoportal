<!-- @format -->

<script setup>
import UsaStates from "@/assets/json/US-states.json";
import { computed, ref, onMounted } from "vue";
import { useApplicationStore } from "@/stores/applicationStore";
import { getAddress } from "@/utils/addressAutocomplete";
import { Form, Field, ErrorMessage } from "vee-validate";
import * as yup from "yup";

// Loading Stores
const applicationStore = useApplicationStore();

// Get Data from application from store
const currentApplication = computed(
  () => applicationStore.getCurrentApplicationData
);

// GPlaces Autocomplete
const gAddressAutocomplete = ref("");
const gAddressCity = ref("");
const gAddressState = ref("");
const gAddressZip = ref("");

// Get extracted data from store
const extractedData = computed(() => applicationStore.getExtractedData);

// Form initial values with extracted data
const initialValues = computed(() => {
  const extracted = extractedData.value?.portal_data?.insured;
  if (!extracted) return {};
  
  return {
    contact: {
      name: extracted.contact?.name || "",
      phone: extracted.contact?.phone || "",
      email: extracted.contact?.email || ""
    },
    address: {
      address1: extracted.address?.address1 || "",
      city: extracted.address?.city || "",
      state: extracted.address?.state || "",
      zip: extracted.address?.zip || ""
    }
  };
});

// validation and Form scheme
const validationSchema = yup.object({
  contact: yup.object({
    name: yup.string().required("Please enter name").label("Name"),
    phone: yup
      .string()
      .required("Please enter phone number")
      .test("firstChar", "First character should not be 1", (value) => {
        return value.charAt(0) !== "1" && value.charAt(1) !== "1";
      })
      .label("Phone"),
    email: yup.string().email().required("Please enter email").label("Email"),
  }),
  address: yup.object({
    address1: yup.string().required("Please enter address"),
    city: yup.string().required("Please enter city"),
    state: yup.string().required("Please select state"),
    zip: yup.string().required("Please enter zip code"),
  }),
});

// Phone Number Formatter
const rawPhoneNumber = ref(extractedData.value?.portal_data?.insured?.contact?.phone?.replace(/\D/g, "") || "");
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

// On Mounted activate GPlaces Autocomplete
onMounted(async () => {
  getAddress(gAddressAutocomplete, gAddressCity, gAddressState, gAddressZip, "gAddressAutocomplete");
  
  // Set address fields from extracted data if available
  const extracted = extractedData.value?.portal_data?.insured;
  if (extracted?.address) {
    gAddressAutocomplete.value = extracted.address.address1 || "";
    gAddressCity.value = extracted.address.city || "";
    gAddressState.value = extracted.address.state || "";
    gAddressZip.value = extracted.address.zip || "";
  }
}); 
</script>

<template>
  <div>
    <Form
      @submit="onSubmit"
      :validation-schema="validationSchema"
      :initial-values="initialValues"
      autocomplete="off"
    >
      <div class="row">
        <!-- Insured Full Name -->
        <div class="col-lg-4">
          <div class="form-floating mb-3">
            <Field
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
              :value="
                currentApplication.insured.contact
                  ? currentApplication.insured.contact.email
                  : ''
              "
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
            <Field name="contact.phone" v-slot="{ field }">
              <input
                v-bind="field"
                maxlength="10"
                @input="formattedPhoneNumber = $event.target.value"
                @paste="handlePhonePaste"
                :value="
                  currentApplication.insured.contact
                    ? currentApplication.insured.contact.phone
                    : formattedPhoneNumber
                "
                name="contact.phone"
                class="form-control"
                id="insuredPhoneNumber"
                placeholder
              />
            </Field>
            <label for="insuredPhoneNumber">Insured Phone Number</label>
            <ErrorMessage class="text-danger" name="contact.phone" />
          </div>
        </div>

        <!-- Insured Address1 -->
        <div class="col-lg-4">
          <div class="form-floating mb-3">
            <Field
              :value="
                currentApplication.insured.address
                  ? currentApplication.insured.address.address1
                  : ''
              "
              name="address.address1"
              class="form-control"
              id="gAddressAutocomplete"
              placeholder
              v-model="gAddressAutocomplete"
            />
            <label for="gAddressAutocomplete">Address</label>
            <ErrorMessage class="text-danger" name="address.address1" />
          </div>
        </div>

        <!-- Insured Address City -->
        <div class="col-lg-4">
          <div class="form-floating mb-3">
            <Field
              :value="
                currentApplication.insured.address
                  ? currentApplication.insured.address.city
                  : ''
              "
              name="address.city"
              class="form-control"
              id="insuredAddressCity"
              v-model="gAddressCity"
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
              :value="
                currentApplication.insured.address
                  ? currentApplication.insured.address.state
                  : ''
              "
              name="address.state"
              as="select"
              class="form-select"
              id="insuredAddressState"
              v-model="gAddressState"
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
              :value="
                currentApplication.insured.address
                  ? currentApplication.insured.address.zip
                  : ''
              "
              name="address.zip"
              class="form-control"
              id="insuredAddressZip"
              placeholder
              v-model="gAddressZip"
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
            Save & Continue <i class="bi bi-arrow-bar-down"></i>
          </button>
        </div>
      </div>
    </Form>
  </div>
</template>
