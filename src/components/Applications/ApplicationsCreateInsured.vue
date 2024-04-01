<script setup>
import UsaStates from "@/assets/json/US-states.json";
import { computed } from "vue";
import { useApplicationStore } from "@/stores/applicationStore";
import { Form, Field, ErrorMessage } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import * as zod from "zod";

const applicationsStore = useApplicationStore();

const currentApplication = computed(
  () => applicationsStore.getCurrentApplicationData
);

// validation and Form scheme using Zod
const validationSchema = toTypedSchema(
  zod.object({
    contact: zod.object({
      name: zod.string().min(4),
      phone: zod.string().min(10),
      email: zod.string().min(6).email(),
    }),
    address: zod.object({
      address1: zod.string().min(5),
      city: zod.string().min(1),
      state: zod.string().min(1),
      zip: zod.string().min(3),
    }),
  })
);

// vanella javascript to click

const openPolicyInfo = () => {
  var policyInfoBtn = document.getElementById("policyInfoBtn");
  policyInfoBtn.click();
};

// Gets form data son submit and post
const onSubmit = (formData) => {
  // Save insured information
  applicationsStore.saveInsuredInfo(formData);
  // after validations and submit open the next option
  openPolicyInfo();
};
</script>

<template>
  <div>
    <Form @submit="onSubmit" :validation-schema="validationSchema">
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
            <Field
              :value="
                currentApplication.insured.contact
                  ? currentApplication.insured.contact.phone
                  : ''
              "
              name="contact.phone"
              class="form-control"
              id="insuredPhoneNumber"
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
              :value="
                currentApplication.insured.address
                  ? currentApplication.insured.address.address1
                  : ''
              "
              name="address.address1"
              class="form-control"
              id="insuredAddress1"
              placeholder
            />
            <label for="insuredAddress1">Address</label>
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
            />
            <label for="insuredAddressZip">Zipcode</label>
            <ErrorMessage class="text-danger" name="address.zip" />
          </div>
        </div>

        <!-- Submit button -->
        <div class="col text-center">
          <button type="submit" class="btn btn-primary mt-2">
            Next Step - Enter Policy Info
          </button>
        </div>
      </div>
    </Form>
  </div>
</template>
