<script setup>
import UsaStates from "@/assets/json/US-states.json";
import router from "@/router";
import { ref, computed } from "vue";
import { useAgencyStore } from "@/stores/agencyStore";
import { useAuthStore } from "@/stores/authStore";
import { Form, Field, ErrorMessage } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import * as zod from "zod";

// Loading Stores
const agencyStore = useAgencyStore();
const authStore = useAuthStore();

// Main Const
const minFileSize = 1;
const agentEmail = authStore.getAuthUser.email;
const anualFinanceVolumeOptions = ["25%", "50%", "75%+"];
const brokerageTotalAnnualPremiumOptions = ["Below $10M", "Above $10M"];
const agencyExist = computed(() => agencyStore.getAgencyExits);
const disableForm = ref(false);

// Go Back in browser history
const handleGoBack = () => {
  router.go(-1);
};

// validation and Form scheme using Zod
const validationSchema = toTypedSchema(
  zod.object({
    agencyData: zod.object({
      agent: zod.object({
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
      name: zod.string().min(4),
      license: zod.string().min(5),
      licenseState: zod.string().min(1),
      yearsInBusiness: zod.number().min(1),
      employees: zod.number().min(1),
      annualVolume: zod.string().min(1),
      annualPremium: zod.string().min(1),
      opt: zod.string().min(1),
      agreement: zod.string().min(1),
    }),
    files: zod.object({
      eoFile: zod
        .any()
        .refine((file) => file?.size >= minFileSize, `File is required`),
    }),
  })
);

// Gets form data son submit and post
const onSubmit = async (formData) => {
  // disable form
  disableForm.value = true;

  // Send Data to Store
  await agencyStore.createAgency(formData);

  // if agency exist
  if (agencyExist.value) {
    router.push({ name: "pending" });
  }
};
</script>

<template>
  <div>
    <h3 class="mb-4">Create Agency on PAVO</h3>
    <Form @submit="onSubmit" :validation-schema="validationSchema">
      <!-- Agents Info -->
      <div class="card text-bg-light mb-4">
        <div class="card-header">Agent Information</div>
        <div class="card-body">
          <div class="row">
            <!-- Agent Full Name -->
            <div class="col-lg-4">
              <div class="form-floating mb-3">
                <Field
                  name="agencyData.agent.name"
                  class="form-control"
                  id="agentName"
                  :disabled="disableForm"
                  placeholder
                />
                <label for="agentName">Agent Full Name</label>
                <ErrorMessage
                  class="text-danger"
                  name="agencyData.agent.name"
                />
              </div>
            </div>

            <!-- Agent Email-->
            <div class="col-lg-4">
              <div class="form-floating mb-3">
                <Field
                  readonly
                  name="agencyData.agent.email"
                  :value="agentEmail"
                  class="form-control"
                  id="agentEmail"
                  :disabled="disableForm"
                  placeholder
                />
                <label for="agentEmail">Agent Email</label>
                <ErrorMessage
                  class="text-danger"
                  name="agencyData.agent.email"
                />
              </div>
            </div>

            <!-- Agent Phone Number -->
            <div class="col-lg-4">
              <div class="form-floating mb-3">
                <Field
                  name="agencyData.agent.phone"
                  class="form-control"
                  id="agentPhoneNumber"
                  :disabled="disableForm"
                  placeholder
                />
                <label for="agentPhoneNumber">Agent Phone Number</label>
                <ErrorMessage
                  class="text-danger"
                  name="agencyData.agent.phone"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Brokerage Info -->
      <div class="card text-bg-light mb-3">
        <div class="card-header">Brokerage Information</div>
        <div class="card-body">
          <div class="row">
            <!-- Residence Brokerage License -->
            <div class="col-lg-4">
              <div class="form-floating mb-3">
                <Field
                  name="agencyData.license"
                  class="form-control"
                  id="brokerLicense"
                  :disabled="disableForm"
                  placeholder
                />
                <label for="brokerLicense">Residence Broker License</label>
                <ErrorMessage class="text-danger" name="agencyData.license" />
              </div>
            </div>

            <!-- Brokerage State License -->
            <div class="col-lg-3">
              <div class="form-floating mb-3">
                <Field
                  name="agencyData.licenseState"
                  as="select"
                  class="form-select"
                  id="brokerageLicenseState"
                  :disabled="disableForm"
                >
                  <option
                    v-for="(state, key) in UsaStates"
                    :key="key"
                    :value="state.value"
                  >
                    {{ state.text }}
                  </option>
                </Field>
                <label for="brokerageLicenseState"
                  >Resident License State</label
                >
                <ErrorMessage
                  class="text-danger"
                  name="agencyData.licenseState"
                />
              </div>
            </div>

            <!-- Brokerage Name-->
            <div class="col-lg-5">
              <div class="form-floating mb-3">
                <Field
                  name="agencyData.name"
                  class="form-control"
                  id="brokerageName"
                  :disabled="disableForm"
                  placeholder
                />
                <label for="brokerageName">Brokerage Name</label>
                <ErrorMessage class="text-danger" name="agencyData.name" />
              </div>
            </div>

            <!-- Brokerage Address Street -->
            <div class="col-lg-4">
              <div class="form-floating mb-3">
                <Field
                  name="agencyData.address.address1"
                  class="form-control"
                  id="brokerageAddressStreet"
                  :disabled="disableForm"
                  placeholder
                />
                <label for="brokerageAddressStreet"
                  >Brokerage Street Address</label
                >
                <ErrorMessage
                  class="text-danger"
                  name="agencyData.address.address1"
                />
              </div>
            </div>

            <!-- Brokerage Address City -->
            <div class="col-lg-3">
              <div class="form-floating mb-3">
                <Field
                  name="agencyData.address.city"
                  class="form-control"
                  id="brokerageAddressCity"
                  :disabled="disableForm"
                  placeholder
                />
                <label for="brokerageAddressCity">Brokerage City</label>
                <ErrorMessage
                  class="text-danger"
                  name="agencyData.address.city"
                />
              </div>
            </div>

            <!-- Brokerage Address State -->
            <div class="col-md-6 col-lg-3">
              <div class="form-floating mb-3">
                <Field
                  name="agencyData.address.state"
                  as="select"
                  class="form-select"
                  id="brokerageAddressState"
                  :disabled="disableForm"
                >
                  <option
                    v-for="(state, key) in UsaStates"
                    :key="key"
                    :value="state.value"
                  >
                    {{ state.text }}
                  </option>
                </Field>
                <label for="brokerageAddressState">Brokerage State</label>
                <ErrorMessage
                  class="text-danger"
                  name="agencyData.address.state"
                />
              </div>
            </div>

            <!-- Brokerage Address Zip -->
            <div class="col-md-6 col-lg-2">
              <div class="form-floating mb-3">
                <Field
                  name="agencyData.address.zip"
                  class="form-control"
                  id="brokerAddressZip"
                  :disabled="disableForm"
                  placeholder
                />
                <label for="brokerAddressZip">Brokerage Zip</label>
                <ErrorMessage
                  class="text-danger"
                  name="agencyData.address.zip"
                />
              </div>
            </div>

            <!-- Brokerage Years in business -->
            <div class="col-lg-3">
              <div class="form-floating mb-3">
                <Field
                  name="agencyData.yearsInBusiness"
                  class="form-control"
                  id="brokerageYearsInBusiness"
                  type="number"
                  :disabled="disableForm"
                  placeholder
                />
                <label for="brokerageYearsInBusiness">Year in Business</label>
                <ErrorMessage
                  class="text-danger"
                  name="agencyData.yearsInBusiness"
                />
              </div>
            </div>

            <!-- Brokerage # of Employees -->
            <div class="col-lg-3">
              <div class="form-floating mb-3">
                <Field
                  name="agencyData.employees"
                  class="form-control"
                  id="brokerageNumEmployees"
                  type="number"
                  :disabled="disableForm"
                  placeholder
                />
                <label for="brokerageNumEmployees"># of Employees</label>
                <ErrorMessage class="text-danger" name="agencyData.employees" />
              </div>
            </div>

            <!-- Brokerage Annual Volume -->
            <div class="col-lg-3">
              <div class="form-floating mb-3">
                <Field
                  name="agencyData.annualVolume"
                  as="select"
                  class="form-select"
                  id="brokerageAnnualVolume"
                  :disabled="disableForm"
                >
                  <option
                    v-for="(option, key) in anualFinanceVolumeOptions"
                    :key="key"
                    :value="option"
                  >
                    {{ option }}
                  </option>
                </Field>
                <label for="brokerageAnnualVolume"
                  >Est. Annual Finance volume</label
                >
                <ErrorMessage
                  class="text-danger"
                  name="agencyData.annualVolume"
                />
              </div>
            </div>

            <!-- Brokerage Total Annual Premium -->
            <div class="col-lg-3">
              <div class="form-floating mb-3">
                <Field
                  name="agencyData.annualPremium"
                  as="select"
                  class="form-select"
                  id="brokerageAnnualPremium"
                  :disabled="disableForm"
                >
                  <option
                    v-for="(option, key) in brokerageTotalAnnualPremiumOptions"
                    :key="key"
                    :value="option"
                  >
                    {{ option }}
                  </option>
                </Field>
                <label for="brokerageAnnualPremium"
                  >Est. Total Annual Premiums</label
                >
                <ErrorMessage
                  class="text-danger"
                  name="agencyData.annualPremium"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Radio for Opt In -->
      <div class="form-check">
        <Field
          class="form-check-input"
          value="optIn"
          type="radio"
          name="agencyData.opt"
          id="optIn"
          :disabled="disableForm"
        />
        <label class="form-check-label xs-text" for="optIn">
          <b>OPT IN</b> - By checking this box and signing below, you understand
          that you OPT IN to receive electronic notices from US Premium Finance.
          You knowingly and voluntarily give up and waive all rights to receive
          written notices delivered by U.S. Mail and agree that receipt of said
          notices delivered by electronic transmission satisfies any legal
          notice requirements. Consent to receive electronic notices may be
          withdrawn in writing at any time.
        </label>
      </div>

      <!-- Radio for Opt Out -->
      <div class="form-check">
        <Field
          class="form-check-input"
          value="optOut"
          type="radio"
          name="agencyData.opt"
          id="optOut"
          :disabled="disableForm"
        />
        <label class="form-check-label xs-text" for="optOut">
          <b>OPT OUT</b> - By checking this box and signing below, you
          understand that you OPT OUT of receiving electronic notices. You will
          only receive notices from US Premium Finance in written form delivered
          via U.S. mail.
        </label>
      </div>
      <ErrorMessage class="text-danger" name="agencyData.opt" />

      <!-- Checkbox Agreement -->
      <div class="form-check my-4">
        <Field
          name="agencyData.agreement"
          class="form-check-input"
          type="checkbox"
          id="agreement"
          value="agreed"
          :disabled="disableForm"
        />
        <label class="form-check-label xs-text" for="agreement">
          I have read and agree to Pavo PavoInsure.com
          <a target="_blank" href="https://www.pavoinsure.com/terms"
            >Terms of Service</a
          >
          and
          <a target="_blank" href="https://www.pavoinsure.com/privacy"
            >Privacy Policy</a
          >
        </label>
        <ErrorMessage class="text-danger" name="agencyData.agreement" />
      </div>

      <!-- Upload Documentes -->
      <div class="input-group custom-file-button">
        <label class="input-group-text" for="inputGroupFile">
          <i class="bi bi-cloud-arrow-up"></i>
          &nbsp; Upload E & O
        </label>
        <Field
          name="files.eoFile"
          type="file"
          accept=".jpg, .png, .jpeg, .doc, .docx, .pdf, .tif, .tiff|image/*"
          class="form-control"
          id="inputGroupFile"
        />
        <ErrorMessage class="text-danger" name="files.eoFile" />
      </div>

      <!-- Submit button -->
      <button
        type="submit"
        class="btn btn-primary mt-5 float-end"
        :disabled="disableForm"
      >
        Create Agency Account
      </button>

      <!-- Cancel Button and go back -->
      <button
        @click="handleGoBack()"
        class="btn btn-link mt-5 px-5 mx-5 float-end"
        :disabled="disableForm"
      >
        Cancel
      </button>
    </Form>
  </div>
</template>

<style scoped>
.custom-file-button {
  max-width: 450px;
}

.custom-file-button input[type="file"] {
  margin-left: -2px !important;
}

.custom-file-button ::-webkit-file-upload-button {
  display: none;
}

.custom-file-button::file-selector-button {
  display: none;
}
</style>
