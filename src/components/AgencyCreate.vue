<script setup>
import UsaStates from "@/assets/json/US-states.json";
import SignaturesForm from "@/components/Signatures/SignaturesForm.vue";
import router from "@/router";
import { ref, computed, onMounted } from "vue";
import { getAddress } from "@/utils/addressAutocomplete";
import { useAgencyStore } from "@/stores/agencyStore";
import { useAuthStore } from "@/stores/authStore";
import { useToastStore } from "@/stores/toastStore";
import { useFileUploadStore } from "@/stores/fileUploadStore";
import { Form, Field, ErrorMessage } from "vee-validate";
import * as yup from "yup";

// Loading Stores
const agencyStore = useAgencyStore();
const authStore = useAuthStore();
const fileUpload = useFileUploadStore();
const toastStore = useToastStore();

// Main Const
const signaturesFormRef = ref(null);
const agentEmail = authStore.getAuthUser.email;
const anualFinanceVolumeOptions = ["25%", "50%", "75%+"];
const brokerageTotalAnnualPremiumOptions = ["Below $10M", "Above $10M"];
const brokerAddOnPointsOptions = ["0 Basis Points - 0%",
                                 "100 Basis Points - 1%",
                                 "200 Basis Points - 2%", 
                                 "300 Basis Points - 3%", 
                                 "400 Basis Points - 4%", 
                                 "500 Basis Points - 5%"]
const selectedFinanceBrokerFees = null
const agencyExist = computed(() => agencyStore.getAgencyExits);
const disableForm = ref(false);

// GPlaces Autocomplete
const gAddressAutocomplete = ref("");
const gAddressCity = ref("");
const gAddressState = ref("");
const gAddressZip = ref("");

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

// Go Back in browser history
const handleGoBack = () => {
  router.go(-1);
};

// validation and Form scheme
const validationSchema = yup.object({
  agencyData: yup.object({
    agent: yup.object({
      name: yup.string().required().label("Full Name"),
      phone: yup.string().min(10).required().label("Phone Number"),
      email: yup.string().email().required(),
    }),
    address: yup.object({
      address1: yup.string().required().label("Address"),
      city: yup.string().required().label("City"),
      state: yup.string().required().label("State"),
      zip: yup.string().required().label("Zipcode"),
    }),
    name: yup.string().required().label("Brokerage Name"),
    license: yup.string().required().label("License"),
    licenseState: yup.string().required().label("License State"),
    yearsInBusiness: yup.number().required("Required"),
    employees: yup.number().required("Required"),
    annualVolume: yup.string().required("Required"),
    annualPremium: yup.string().required("Required"),
    brokerAddOnPoints: yup.string().required("Required"),
    financeBrokerFees: yup.boolean().required("Required"),
    agreement: yup.string().required(" You must agree with Pavo Policies"),
  }),
  files: yup.object({
    eoFile: yup.mixed().optional(),
  }),
});

// Gets form data son submit and post
const onSubmit = async (formData) => {
  // check Required signature
  if (!(await signaturesFormRef.value.signatureCheck())) {
    return;
  }

  // disable form
  disableForm.value = true;

  // show loader
  agencyStore.isLoadingCreate = true;

  // Get Signature File
  const signatureFile = await signaturesFormRef.value.getSignatureFile();
  // upload Signature File
  const signFileName = await fileUpload.uploadFile(signatureFile);
  // Add Signature File Name to Form Data
  if (signFileName !== null) {
    formData.agencyData.signatureFileName = signFileName;
  } else {
    // Turn off loader and cancel submission
    agencyStore.isLoadingCreate = false;
    toastStore.showToastNotification(
      "Agency Error",
      "We are having issues creating your Agency.  Please try again, and if issues continue, contact us at hello@pavoinsure.com"
    );
    return;
  }

  // Get E&O File and Upload it if not empty
  if (typeof formData.files.eoFile !== "undefined") {
    // Upload E&O File
    const eoFileName = await fileUpload.uploadFile(formData.files.eoFile);
    // Add E&O File Name to Form Data
    formData.agencyData.eoFileName = eoFileName;
  }

  // Send Data to Store
  await agencyStore.createAgency(formData);

  // if agency exist
  if (agencyExist.value) {
    router.push({ name: "pending" });
  }
};

// On Mounted activate GPlaces Autocomplete
onMounted(async () => {
  getAddress(gAddressAutocomplete, gAddressCity, gAddressState, gAddressZip);
});
</script>

<template>
  <div>
    <h3 class="mb-4">Create Agency on PAVO</h3>
    <Form @submit="onSubmit" :validation-schema="validationSchema">
      <!-- Agents Info -->
      <div class="card text-bg-light mb-4 cardPavo boxShadow">
        <div class="card-header">Agent Information</div>
        <div class="card-body">
          <div class="row">
            <!-- Agent Full Name -->
            <div class="col-lg-4">
              <div class="form-floating mb-3">
                <Field
                  label="Agent Name"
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
                <Field name="agencyData.agent.phone" v-slot="{ field }">
                  <input
                    v-bind="field"
                    :value="formattedPhoneNumber"
                    @input="formattedPhoneNumber = $event.target.value"
                    class="form-control"
                    id="agentPhoneNumber"
                    :disabled="disableForm"
                    placeholder
                  />
                </Field>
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
      <div class="card text-bg-light mb-3 cardPavo boxShadow">
        <div class="card-header">Brokerage Information</div>
        <div class="card-body">
          <div class="row">
            <!-- Individual Agent/Producer License # -->
            <div class="col-lg-4">
              <div class="form-floating mb-3">
                <Field
                  name="agencyData.license"
                  class="form-control"
                  id="brokerLicense"
                  :disabled="disableForm"
                  placeholder
                />
                <label for="brokerLicense">Individual Agent/Producer License #</label>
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
                  id="gAddressAutocomplete"
                  :disabled="disableForm"
                  v-model="gAddressAutocomplete"
                  placeholder
                />
                <label for="gAddressAutocomplete"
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
                  v-model="gAddressCity"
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
                  v-model="gAddressState"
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
                  v-model="gAddressZip"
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
            <div class="col-lg-3">
              <div class="form-floating mb-3">
                <Field
                  name="agencyData.brokerAddOnPoints"
                  as="select"
                  class="form-select"
                  id="brokerAddOnPoints"
                  :disabled="disableForm"
                >
                  <option v-for="(option, key) in brokerAddOnPointsOptions"
                  :key="key"
                  :value="option"
                  >
                  {{ option }}
                </option>
                </Field>
                <label for="brokerAddOnPoints">Broker Add-On Points</label>
                <ErrorMessage
                  class="text-danger"
                  name="agencyData.brokerAddOnPoints"
                />
              </div>
            </div>
            <div class="col-lg-3">
              <div class="form-floating mb-3">
                <Field
                  name="agencyData.financeBrokerFees"
                  as="select"
                  class="form-select"
                  id="financeBrokerFees"
                  :disabled="disableForm"
                  :v-model = "selectedFinanceBrokerFees"
                >
                  <option :value="true">Yes</option>
                  <option :value="false">No</option>
                </Field>
                <label for="financeBrokerFees">Finance Broker Fees</label>
                <ErrorMessage
                  class="text-danger"
                  name="agencyData.financeBrokerFees"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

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
          I have read and agree to PAVO Insurance Solutions Inc.
          <a target="_blank" href="https://www.pavoinsure.com/terms"
            >Terms of Service </a
          >,
          <a target="_blank" href="https://www.pavoinsure.com/privacy"
            >Privacy Policy </a
          >, and electronic notices. I elect to Opt In to receive electronic
          notices from PAVO vendors and delivery by email satisfies any legal
          notice requirements.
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
          accept=".docx, .pdf"
          class="form-control"
          id="inputGroupFile"
        />
        <ErrorMessage class="text-danger" name="files.eoFile" />
      </div>

      <div class="mt-3"><SignaturesForm ref="signaturesFormRef" /></div>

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
