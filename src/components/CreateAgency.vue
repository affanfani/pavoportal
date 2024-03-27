<script setup>
import UsaStates from "@/assets/json/US-states.json";
import router from "@/router";
import { useAuthStore } from "@/stores/authStore";
import { Form, Field, ErrorMessage } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import * as zod from "zod";

const authStore = useAuthStore();
const MAX_FILE_SIZE = 100000; //1MB
const anualFinanceVolumeOptions = ["25%", "50%", "75%+"];
const brokerageTotalAnnualPremiumOptions = ["Below $10M", "Above $10M"];

// validation scheme using Zod
const validationSchema = toTypedSchema(
  zod.object({
    agentName: zod.string().min(4),
    agentEmail: zod.string().min(6).email(),
    agentPhoneNumber: zod.string().min(10),
    brokerLicence: zod.string().min(5),
    brokerageStateLicense: zod.string().min(1),
    brokerageName: zod.string().min(4),
    brokerageAdressStreet: zod.string().min(5),
    brokerageAddressCity: zod.string().min(1),
    brokerageAddressState: zod.string().min(1),
    brokerAddressZip: zod.string().min(3),
    brokerageYearsInBusiness: zod.number().min(1),
    brokerageNumEmployees: zod.number().min(1),
    brokerageAnnualFinance: zod.string().min(1),
    brokerageTotalAnnualPremium: zod.string().min(1),
    optOption: zod.string().min(1),
    agreement: zod.string().min(1),
    eoFile: zod
      .any()
      .optional()
      .refine(
        (files) => files?.[0]?.size <= MAX_FILE_SIZE,
        `Max file size is 1MB.`
      ),
  })
);
// Go Back in browser history
const handleGoBack = () => {
  router.go(-1);
};

const onSubmit = (signupValues) => {
  console.log(signupValues);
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
                  name="agentName"
                  class="form-control"
                  id="agentName"
                  placeholder
                />
                <label for="agentName">Agent Full Name</label>
                <ErrorMessage class="text-danger" name="agentName" />
              </div>
            </div>
            <!-- Agent Email-->
            <div class="col-lg-4">
              <div class="form-floating mb-3">
                <Field
                  name="agentEmail"
                  class="form-control"
                  id="agentEmail"
                  placeholder
                />
                <label for="agentEmail">Agent Email</label>
                <ErrorMessage class="text-danger" name="agentEmail" />
              </div>
            </div>
            <!-- Agent Phone Number -->
            <div class="col-lg-4">
              <div class="form-floating mb-3">
                <Field
                  name="agentPhoneNumber"
                  class="form-control"
                  id="agentPhoneNumber"
                  placeholder
                />
                <label for="agentPhoneNumber">Agent Phone Number</label>
                <ErrorMessage class="text-danger" name="agentPhoneNumber" />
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
            <!-- Residence Brokerage Licence -->
            <div class="col-lg-4">
              <div class="form-floating mb-3">
                <Field
                  name="brokerLicence"
                  class="form-control"
                  id="brokerLicence"
                  placeholder
                />
                <label for="brokerLicence">Residence Broker Licence</label>
                <ErrorMessage class="text-danger" name="brokerLicence" />
              </div>
            </div>
            <!-- Brokerage State Licence -->
            <div class="col-lg-3">
              <div class="form-floating mb-3">
                <Field
                  name="brokerageStateLicense"
                  as="select"
                  class="form-select"
                  id="brokerageStateLicense"
                >
                  <option
                    v-for="(state, key) in UsaStates"
                    :key="key"
                    :value="state.value"
                  >
                    {{ state.text }}
                  </option>
                </Field>
                <label for="brokerageStateLicense"
                  >Resident License State</label
                >
                <ErrorMessage
                  class="text-danger"
                  name="brokerageStateLicense"
                />
              </div>
            </div>
            <!-- Brokerage Name-->
            <div class="col-lg-5">
              <div class="form-floating mb-3">
                <Field
                  name="brokerageName"
                  class="form-control"
                  id="brokerageName"
                  placeholder
                />
                <label for="brokerageName">Brokerage Name</label>
                <ErrorMessage class="text-danger" name="brokerageName" />
              </div>
            </div>
            <!-- Brokerage Address Street -->
            <div class="col-lg-4">
              <div class="form-floating mb-3">
                <Field
                  name="brokerageAdressStreet"
                  class="form-control"
                  id="brokerageAdressStreet"
                  placeholder
                />
                <label for="brokerageAdressStreet"
                  >Brokerage Street Address</label
                >
                <ErrorMessage
                  class="text-danger"
                  name="brokerageAdressStreet"
                />
              </div>
            </div>
            <!-- Brokerage Address City -->
            <div class="col-lg-3">
              <div class="form-floating mb-3">
                <Field
                  name="brokerageAddressCity"
                  class="form-control"
                  id="brokerageAddressCity"
                  placeholder
                />
                <label for="brokerageAddressCity">Brokerage City</label>
                <ErrorMessage class="text-danger" name="brokerageAddressCity" />
              </div>
            </div>
            <!-- Brokerage Address State -->
            <div class="col-md-6 col-lg-3">
              <div class="form-floating mb-3">
                <Field
                  name="brokerageAddressState"
                  as="select"
                  class="form-select"
                  id="brokerageAddressState"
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
                  name="brokerageAddressState"
                />
              </div>
            </div>
            <!-- Brokerage Address Zip -->
            <div class="col-md-6 col-lg-2">
              <div class="form-floating mb-3">
                <Field
                  name="brokerAddressZip"
                  class="form-control"
                  id="brokerAddressZip"
                  placeholder
                />
                <label for="brokerAddressZip">Brokerage Zip</label>
                <ErrorMessage class="text-danger" name="brokerAddressZip" />
              </div>
            </div>
            <!-- Brokerage Years in business -->
            <div class="col-lg-3">
              <div class="form-floating mb-3">
                <Field
                  name="brokerageYearsInBusiness"
                  class="form-control"
                  id="brokerageYearsInBusiness"
                  type="number"
                  placeholder
                />
                <label for="brokerageYearsInBusiness">Year in Business</label>
                <ErrorMessage
                  class="text-danger"
                  name="brokerageYearsInBusiness"
                />
              </div>
            </div>
            <!-- Brokerage # of Employees -->
            <div class="col-lg-3">
              <div class="form-floating mb-3">
                <Field
                  name="brokerageNumEmployees"
                  class="form-control"
                  id="brokerageNumEmployees"
                  type="number"
                  placeholder
                />
                <label for="brokerageNumEmployees"># of Employees</label>
                <ErrorMessage
                  class="text-danger"
                  name="brokerageNumEmployees"
                />
              </div>
            </div>
            <!-- Brokerage Annual Finance -->
            <div class="col-lg-3">
              <div class="form-floating mb-3">
                <Field
                  name="brokerageAnnualFinance"
                  as="select"
                  class="form-select"
                  id="brokerageAnnualFinance"
                >
                  <option
                    v-for="(option, key) in anualFinanceVolumeOptions"
                    :key="key"
                    :value="option"
                  >
                    {{ option }}
                  </option>
                </Field>
                <label for="brokerageAnnualFinance"
                  >Est. Annual Finance volume</label
                >
                <ErrorMessage
                  class="text-danger"
                  name="brokerageAnnualFinance"
                />
              </div>
            </div>
            <!-- Brokerage Total Annual Premium -->
            <div class="col-lg-3">
              <div class="form-floating mb-3">
                <Field
                  name="brokerageTotalAnnualPremium"
                  as="select"
                  class="form-select"
                  id="brokerageTotalAnnualPremium"
                >
                  <option
                    v-for="(option, key) in brokerageTotalAnnualPremiumOptions"
                    :key="key"
                    :value="option"
                  >
                    {{ option }}
                  </option>
                </Field>
                <label for="brokerageTotalAnnualPremium"
                  >Est. Total Annual Premiums</label
                >
                <ErrorMessage
                  class="text-danger"
                  name="brokerageTotalAnnualPremium"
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
          name="optOption"
          id="optIn"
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
          name="optOption"
          id="optOut"
        />
        <label class="form-check-label xs-text" for="optOut">
          <b>OPT OUT</b> - By checking this box and signing below, you
          understand that you OPT OUT of receiving electronic notices. You will
          only receive notices from US Premium Finance in written form delivered
          via U.S. mail.
        </label>
      </div>
      <ErrorMessage class="text-danger" name="optOption" />

      <!-- Checkbox Agreement -->
      <div class="form-check my-4">
        <Field
          name="agreement"
          class="form-check-input"
          type="checkbox"
          id="agreement"
          value="agreed"
        />
        <label class="form-check-label xs-text" for="agreement">
          I have read and agree to Pavo PavoInsure.com
          <a target="_blank" href="">Terms of Service</a> and
          <a target="_blank" href="">Privacy Policy</a>
        </label>
        <ErrorMessage class="text-danger" name="agreement" />
      </div>

      <!-- Upload Documentes -->
      <div class="input-group custom-file-button">
        <label class="input-group-text" for="inputGroupFile">
          <i class="bi bi-cloud-arrow-up"></i>
          &nbsp; Upload E & O
        </label>
        <Field
          name="eoFile"
          multiple
          type="file"
          accept=".jpg, .png, .jpeg, .doc, .docx, .pdf, .tif, .tiff|image/*"
          class="form-control"
          id="inputGroupFile"
        />
        <ErrorMessage class="text-danger" name="eoFile" />
      </div>

      <!-- Submit button -->
      <button type="submit" class="btn btn-primary mt-5 float-end">
        Create Agency Account
      </button>

      <!-- Cancel Button and go back -->
      <button
        @click="handleGoBack()"
        class="btn btn-link mt-5 px-5 mx-5 float-end"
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
