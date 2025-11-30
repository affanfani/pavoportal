<!-- @format -->

<script setup>
import UsaStates from "@/assets/json/US-states.json";
import { computed, ref, onMounted, watch, nextTick } from "vue";
import { storeToRefs } from "pinia";
import { useApplicationStore } from "@/stores/applicationStore";
import { getAddress } from "@/utils/addressAutocomplete";
import { Form, Field, ErrorMessage } from "vee-validate";
import { useForm } from "vee-validate";

import * as yup from "yup";

const { setFieldValue, values } = useForm();

// Loading Stores
const applicationStore = useApplicationStore();
// Get Data from application from store
const currentApplication = computed(
  () => applicationStore.getCurrentApplicationData
);
const { getProccessedExtractedInfo } = storeToRefs(applicationStore);

// GPlaces Autocomplete
const gAddressAutocomplete = ref("");
const gAddressCity = ref("");
const gAddressState = ref("");
const gAddressZip = ref("");

const initialPhone = computed(() =>
  getProccessedExtractedInfo.value.phone ??
  currentApplication.value?.insured?.contact?.phone ??
  ""
);


const initialValues = computed(() => ({
  contact: {
    name:
      currentApplication.value?.insured?.contact?.name ??
      getProccessedExtractedInfo.value.name ??
      "",
    email:
      currentApplication.value?.insured?.contact?.email ??
      getProccessedExtractedInfo.value.email ??
      "",
    phone: String(initialPhone.value).replace(/\D/g, "").slice(0, 10),
  },
  address: {
    address1:
      currentApplication.value?.insured?.address?.address1 ??
      getProccessedExtractedInfo.value.address ??
      "",
    city:
      currentApplication.value?.insured?.address?.city ??
      getProccessedExtractedInfo.value.city ??
      "",
    state:
      currentApplication.value?.insured?.address?.state ??
      getProccessedExtractedInfo.value.state ??
      "",
    zip:
      currentApplication.value?.insured?.address?.zip ??
      getProccessedExtractedInfo.value.zip_code ??
      "",
  },
}));


const formPhone = ref("");

watch(
  () => getProccessedExtractedInfo.value?.phone,
  (nv) => {
    const digits = (nv ?? "").toString().replace(/\D/g, "").slice(0, 10);
    if (digits !== formPhone.value) formPhone.value = digits;
  },
  { immediate: true } 
);

// validation and Form scheme
const validationSchema = yup.object({
  contact: yup.object({
    name: yup.string().required("Please enter name").label("Name"),
    phone: yup
      .string()
      .transform((v) => (v ? v.replace(/\D/g, "") : v))
      .required("Please enter phone number")
      .matches(/^\d{10}$/, "Phone must be 10 digits")
      .test("firstChar", "First character should not be 1", (value) => {
        if (!value) return true; // lo maneja required
        return value.charAt(0) !== "1";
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

const onPhoneModelUpdate = (val) => {
  const digits = (val ?? "").toString().replace(/\D/g, "").slice(0, 10);
  if (digits !== formPhone.value) formPhone.value = digits;
  getProccessedExtractedInfo.value.phone = digits;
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


const autoAddress1 = computed({
  get: () => getProccessedExtractedInfo.value.address,
  set: (v) => (getProccessedExtractedInfo.value.address = v),
});

const autoCity = computed({
  get: () => getProccessedExtractedInfo.value.city,
  set: (v) => (getProccessedExtractedInfo.value.city = v),
});

const autoState = computed({
  get: () => getProccessedExtractedInfo.value.state,
  set: (v) => (getProccessedExtractedInfo.value.state = v),
});

const autoZip = computed({
  get: () => getProccessedExtractedInfo.value.zip_code,
  set: (v) => (getProccessedExtractedInfo.value.zip_code = v),
});




// onMounted(async () => {
//   getAddress(gAddressAutocomplete, gAddressCity, gAddressState, gAddressZip, "gAddressAutocomplete");
//   await nextTick();
//   if (initialPhone.value) {
//     setFieldValue("contact.phone", initialPhone.value); 
//   }

// }); 



onMounted(() => {
  getAddress(
    autoAddress1,
    autoCity,
    autoState,
    autoZip,
    "gAddressAutocomplete"
  );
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
              :value="
                currentApplication.insured.contact
                  ? currentApplication.insured.contact.name
                  : ''
              "
              v-model="getProccessedExtractedInfo.name"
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
                  : getProccessedExtractedInfo.email
              "
              v-model="getProccessedExtractedInfo.email"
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
              name="contact.phone"
              as="input"
              type="tel"
              class="form-control"
              id="insuredPhoneNumber"
              inputmode="numeric"
              pattern="[0-9]*"
              maxlength="10"
              v-model="formPhone"
              @update:modelValue="onPhoneModelUpdate"
              placeholder="Phone number"
            />
            <label for="insuredPhoneNumber">Insured Phone Number</label>
            <ErrorMessage class="text-danger" name="contact.phone" />
          </div>
        </div>

        <!-- Insured Address1 -->
        <div class="col-lg-4">
          <div class="form-floating mb-3">
            <Field
                name="address.address1"
                class="form-control"
                id="gAddressAutocomplete"
                placeholder
                v-model="autoAddress1"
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
              v-model="getProccessedExtractedInfo.city"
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
              v-model="getProccessedExtractedInfo.state"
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
              v-model="getProccessedExtractedInfo.zip_code"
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
