<script setup>
import { computed, onBeforeMount, ref, watch } from "vue";
import UsaStates from "@/assets/json/US-states.json";
import Carriers from "@/assets/json/carriers.json";
import { getAddressByRef } from "@/utils/addressAutocomplete";
import {
  sortLOBs,
  sortCarriers,
} from "@/utils/arraySortFind";
import { useApplicationStore } from "@/stores/applicationStore";
import { useIntermediaryStore } from "@/stores/intermediariesStore";
import { useCarrierStore } from "@/stores/carrierStore";
import { useLineOfBusinessStore } from "@/stores/lineOfBusinessStore";
import { Field, Form, ErrorMessage, FieldArray } from "vee-validate";
import * as yup from "yup";
import ApplicationsSearchSelector from "@/components/Applications/ApplicationsSearchSelector.vue";
import { notifySlack, notifyEmail } from "@/utils/notifications";
import router from "@/router";

// Loading Stores
const applicationStore = useApplicationStore();
const intermediariesStore = useIntermediaryStore();
const carrierStore = useCarrierStore();
const lobStore = useLineOfBusinessStore();

// Fetch intermediaries and LOBs on component mount
onBeforeMount(() => {
  intermediariesStore.fetchIntermediaries();
  carrierStore.fetchCarriers();
  lobStore.fetchLobs();
});

// Get intermediaries data
const intermediaries = computed(
  () => intermediariesStore.getIntermediaries
);
// Get line of Business data
const lineOfBusiness = computed(
  () => lobStore.getLobs
);

// Get carriers data
const carriers = computed(
  () => carrierStore.getCarriers
);

// Get application data
const applicationData = computed(
  () => applicationStore.getApplicationDetailsData
);

const isFocused = ref({});

const onFocus = (idx) => {
  isFocused.value[idx] = true;
};

const onBlur = (idx) => {
  setTimeout(() => {
    // Delay blur event to avoid closing the dropdown immediately after click
    isFocused.value[idx] = false;
  }, 100);
};

// Main Const
const daysToCancel = [10, 15, 20, 30, 40, 50, 60];

// Initial Structure data
const initialData = {
  policies: [
    {
      carrierUid: "",
      carrier: {
        name: "",
        address: {
          address1: "",
          city: "",
          state: "",
          zip: "",
        }
      },
      lobUid: "",
      effectiveDate: "",
      premium: "",
      fees: {
        policyFee: 0,
        taxStampFee: 0,
        brokerFee: 0,
      },
      daysToCancel: "",
      minimumEarnedPercent: 0,
      auditablePolicy: false,
      hasShortRateTerms: false,
      hasFilings: false,
      intermediaryUid: "",
      intermediary: {
        name: "",
        address: {
          address1: "",
          city: "",
          state: "",
          zip: "",
        }
      },
      description: "",
    },
  ],
};

// GPlaces Autocomplete
const gAddressRefs = ref([{
  gAddressAutocomplete: "",
  gAddress: "",
  gAddressCity: "",
  gAddressState: "",
  gAddressZip: ""
}])

const cAddressRefs = ref([{
  cAddressAutocomplete: "",
  cAddress: "",
  cAddressCity: "",
  cAddressState: "",
  cAddressZip: ""
}])

// validator function and passes gAddressRefs 
const intermediaryAddressUnique = (address) => {
  if (!address?.address1 || !address?.city || !address?.state || !address?.zip) return true;

  const foundAddresses = gAddressRefs.value.filter((gAddress) => gAddress.gAddress === address.address1)

  // Ensure name check works correctly
  const sameExists = localIntermediaryName.value.slice(0, -1).includes(address.name)

  if (foundAddresses.length > 1 && !sameExists) {
    return false;
  }
  const addressWithAutocomplete = foundAddresses[0];
  const val = intermediaries.value?.find(
    (intermediary) =>
      intermediary?.address &&
      (intermediary.address.address1?.trim().toLowerCase() === addressWithAutocomplete.gAddressAutocomplete.trim().toLowerCase() || intermediary.address.address1?.trim().toLowerCase() === addressWithAutocomplete.gAddress.trim().toLowerCase()) &&
      intermediary.address.city?.trim().toLowerCase() === addressWithAutocomplete.gAddressCity.trim().toLowerCase() &&
      intermediary.address.state?.trim().toLowerCase() === addressWithAutocomplete.gAddressState.trim().toLowerCase() &&
      intermediary.address.zip?.trim() === addressWithAutocomplete.gAddressZip.trim()
  );

  return !val;
};

// wholesaler
const wholesalerDetailsSchema = yup.object().shape({
  name: yup.string().required().label("Wholesaler Or General Agent"),
  address: yup.object({
    address1: yup.string()
      .required("Required")
      .test(
        "is-unique",
        "This address is already in use",
        function (value) {
          // Use the full address object for validation
          const intermediaryName = this.from[1].value.name;
          return intermediaryAddressUnique({
            name: intermediaryName,
            address1: value,
            city: this.parent.city,
            state: this.parent.state,
            zip: this.parent.zip
          });
        }
      ),
    city: yup.string().required("Required"),
    state: yup.string().required("Required"),
    zip: yup.string().required("Required"),
  }),
});

const defaultWholesalerDetailsSchema = yup.object().shape({
  name: yup.string().notRequired(),
  address: yup.object({
    address1: yup.string().notRequired(),
    city: yup.string().notRequired(),
    state: yup.string().notRequired(),
    zip: yup.string().notRequired(),
  }),
});

// validator function and passes cAddressRefs 
const carrierAddressUnique = (address) => {
  if (!address?.address1 || !address?.city || !address?.state || !address?.zip) return true;

  const foundAddresses = cAddressRefs.value.filter((cAddress) => cAddress.cAddress === address.address1)
  // Ensure name check works correctly
  const sameExists = localCarrierName.value.slice(0, -1).includes(address.name)

  if (foundAddresses.length > 1 && !sameExists) {
    return false;
  }
  const addressWithAutocomplete = foundAddresses[0];

  const val = carriers.value?.find(
    (carrier) =>
      carrier?.address &&
      (carrier.address.address1?.trim().toLowerCase() === addressWithAutocomplete.cAddressAutocomplete.trim().toLowerCase() || carrier.address.address1?.trim().toLowerCase() === addressWithAutocomplete.cAddress.trim().toLowerCase()) &&
      carrier.address.city?.trim().toLowerCase() === addressWithAutocomplete.cAddressCity.trim().toLowerCase() &&
      carrier.address.state?.trim().toLowerCase() === addressWithAutocomplete.cAddressState.trim().toLowerCase() &&
      carrier.address.zip?.trim() === addressWithAutocomplete.cAddressZip.trim()
  );
  return !val;
};

// carries 
const carrierDetailsSchema = yup.object().shape({
  name: yup.string().required().label("Carrier Name"),
  address: yup.object({
    address1: yup.string()
      .required("Required")
      .test(
        "is-unique",
        "This address is already in use",
        function (value) {
          // Use the full address object for validation
          const carrierName = this.from[1].value.name;
          return carrierAddressUnique({
            name: carrierName,
            address1: value,
            city: this.parent.city,
            state: this.parent.state,
            zip: this.parent.zip
          });
        }
      ),
    city: yup.string().required("Required"),
    state: yup.string().required("Required"),
    zip: yup.string().required("Required"),
  }),
});

const defaultCarrierDetailsSchema = yup.object().shape({
  name: yup.string().notRequired(),
  address: yup.object({
    address1: yup.string().notRequired(),
    city: yup.string().notRequired(),
    state: yup.string().notRequired(),
    zip: yup.string().notRequired(),
  }),
});


// validation and Form scheme
const schema = yup.object().shape({
  policies: yup
    .array()
    .of(
      yup.object().shape({
        lobUid: yup.string().required("Please enter coverage type").label("Coverage Type"),
        effectiveDate: yup.string().required("Please select policy effective date").label("Policy Effective Date"),
        policyTerm: yup.number().required().min(1).label("Policy Term").typeError("Please enter the policy term in months "),
        premium: yup.mixed()
          .required("Policy Premium is required")
          .label("Policy Premium"),
        carrierUid: yup.string().required("Please enter insurance company name").label("Insurance Company"),
        carrier: yup.object().when("carrierUid", {
          is: "1",
          then: () => carrierDetailsSchema,
          otherwise: () => defaultCarrierDetailsSchema,
        }),
        intermediaryUid: yup.string().required("Please enter wholesaler or general agent name").label("Wholesaler Or General Agent"),
        intermediary: yup.object().when("intermediaryUid", {
          is: "1",
          then: () => wholesalerDetailsSchema,
          otherwise: () => defaultWholesalerDetailsSchema,
        }),
        fees: yup.object({
          policyFee: yup.mixed()
            .required("Policy Fee is required")
            .test('is-valid-amount', 'Please enter a valid policy fee', function(value) {
              if (value === '' || value === null || value === undefined) {
                const fieldPath = this.path;
                const policyIndex = fieldPath.match(/policies\[(\d+)\]\.fees\.policyFee/)?.[1];
                
                if (policyIndex !== undefined) {
                  const feeValue = feeState.value[policyIndex]?.fees?.policyFee;
                  if (feeValue !== undefined && feeValue !== 0) {
                    return false;
                  }
                }
                return this.originalValue === undefined || this.originalValue === '' || this.originalValue === null;
              }
              const numericValue = parseFloat(value);
              return !isNaN(numericValue) && numericValue >= 0;
            })
            .label("Policy Fees"),
          taxStampFee: yup.mixed()
            .required("Tax Stamp Fee is required")
            .test('is-valid-amount', 'Please enter a valid tax stamp fee', function(value) {
              if (value === '' || value === null || value === undefined) {
                const fieldPath = this.path;
                const policyIndex = fieldPath.match(/policies\[(\d+)\]\.fees\.taxStampFee/)?.[1];
                
                if (policyIndex !== undefined) {
                  const feeValue = feeState.value[policyIndex]?.fees?.taxStampFee;
                  if (feeValue !== undefined && feeValue !== 0) {
                    return false;
                  }
                }
                return this.originalValue === undefined || this.originalValue === '' || this.originalValue === null;
              }
              const numericValue = parseFloat(value);
              return !isNaN(numericValue) && numericValue >= 0;
            })
            .label("Taxes"),
          brokerFee: yup.mixed()
            .required("Broker Fee is required")
            .test('is-valid-amount', 'Please enter a valid broker fee', function(value) {
              if (value === '' || value === null || value === undefined) {
                const fieldPath = this.path;
                const policyIndex = fieldPath.match(/policies\[(\d+)\]\.fees\.brokerFee/)?.[1];
                
                if (policyIndex !== undefined) {
                  const feeValue = feeState.value[policyIndex]?.fees?.brokerFee;
                  if (feeValue !== undefined && feeValue !== 0) {
                    return false;
                  }
                }
                return this.originalValue === undefined || this.originalValue === '' || this.originalValue === null;
              }
              const numericValue = parseFloat(value);
              return !isNaN(numericValue) && numericValue >= 0;
            })
            .label("Broker Fees"),
        }),
        daysToCancel: yup.number().required().label("Days To Cancel").typeError("Please select days to cancel"),
        minimumEarnedPercent: yup
          .number()
          .required("Minimum Earned Premium is required")
          .min(0, "Minimum Earned Premium cannot be negative")
          .label("Minimum Earned Premium"),
        auditablePolicy: yup.bool(),
        hasShortRateTerms: yup.bool(),
        hasFilings: yup.bool(),
        description: yup.string().required("Description is required").label("Description"),
      })
    )
    .strict(),
});

// Gets form data on submit and post
async function onSubmit(formData) {
  let isValid = true;
  let hasNotFound = false;
  const slackNotifications = [];

  formData.policies = await Promise.all(formData.policies.map(async (policy, idx) => {
    const lob = lineOfBusiness.value.find(
      (lob) => lob.lobUid === policy.lobUid
    );
    
    // Validate minimum earned percent
    if (lob && lob.minimumEarnedPercent !== null) {
      if (policy.minimumEarnedPercent < parseFloat(lob.minimumEarnedPercent)) {
        isValid = false
        showErrorList.value[idx] = true;
        errorMessages.value[idx] = `Minimum Earned Percentage for ${lob.lobName} should be at least ${lob.minimumEarnedPercent}%`;
      } else {
        showErrorList.value[idx] = false;
      }
    }
    
    // Validate premium and fees
    const premium = feeState.value[idx].premium;
    const policyFee = feeState.value[idx].fees.policyFee;
    const taxStampFee = feeState.value[idx].fees.taxStampFee;
    const brokerFee = feeState.value[idx].fees.brokerFee;

    if (!premium || premium <= 0) {
      isValid = false;
      showErrorList.value[idx] = true;
      errorMessages.value[idx] = "Policy Premium must be greater than 0";
    }

    if (policyFee < 0 || taxStampFee < 0 || brokerFee < 0) {
      isValid = false;
      showErrorList.value[idx] = true;
      errorMessages.value[idx] = "Fees cannot be negative";
    }
    
    if (String(policy.carrierUid) === '1') {      
      hasNotFound = true;
      const name = policy.carrier?.name || `Carrier ${idx + 1}`;
      slackNotifications.push({ entryType: "carrier", name });
    }
    
    if (String(policy.intermediaryUid) ==='1') {      
      hasNotFound = true;
      const name = policy.intermediary?.name || `Wholesaler ${idx + 1}`;
      slackNotifications.push({ entryType: "wholesaler", name });
    }

    return {
      ...policy,
      premium: feeState.value[idx].premium,
      fees: feeState.value[idx].fees,
      policyNumber: "TBD",
      expirationDate: "",
      customGuid: "",
      directAppointment: false,
      isEndorsement: true, // Mark as endorsement
    };
  })); 
  
  if (isValid) {
    // Save endorsement information
    await applicationStore.createEndorsement(
      formData.policies,
      applicationData.value.uid
    );
    
    // Sends notifications if apply
    if (slackNotifications.length > 0) {      
      for (const { entryType, name } of slackNotifications) {
        await notifySlack(entryType, name);
        await notifyEmail(entryType, name);
      }
    }  
    
    // Redirect to application details
    router.push({
      name: "applicationdetails",
      params: { uid: applicationData.value.uid },
    });
  } else {
    console.warn('⛔ Validation stopped. There are errors or fields marked "Not Found."');
  }
}

function handleFocus(event, idx) {
  if (event.target.value === '0' || event.target.value === 0) {
    event.target.value = '';
    this.$set(this.mepValues, idx, '');
  }
}

const carrierName = ref([]);
watch(() => carrierName, (newName) => {
  if (newName) {
    carrierStore.localCarrierName = newName;
  }
});

const intermediaryName = ref([]);
watch(() => intermediaryName, (newName) => {
  if (newName) {
    intermediariesStore.localIntermediaryName = newName;
  }
});

// handle input
const handleInput = async (idx, type) => {
  if (type === "wholesaler") {
    await getAddressByRef(gAddressRefs.value[idx], `wholesaleraddress_${idx}`, intermediariesStore, idx);
    intermediariesStore.addIntermediary(null, idx);
  } else if (type === "carrier") {
    await getAddressByRef(cAddressRefs.value[idx], `carrieraddress_${idx}`, carrierStore, idx);
    carrierStore.addCarrier(null, idx);
  }
};

// Reactive array to store filtered carriers
const filteredCarriers = ref([]);

// Get carriers data
const localCarriers = computed(
  () => carrierStore.getLocalCarrier
)

// Get carriers data
const localCarrierName = computed(
  () => carrierStore.getLocalCarrierName
)

// Method to filter carriers based on user input
const filterCarriers = (idx) => {
  const input = carrierStore.localCarrierName[idx];
  if (input) {
    filteredCarriers.value = carrierStore.getLocalCarrier.filter(carrier => {
      return carrier?.name?.toLowerCase().includes(input.toLowerCase()) || false;
    });
  } else {
    filteredCarriers.value = [];
  }
};

// Method to handle selecting a carrier from the suggestions list
const selectCarrier = (e, carrier, idx) => {
  e.preventDefault();
  // Check if cAddressRefs[idx] exists, otherwise create an entry for it
  if (!cAddressRefs.value[idx]) {
    cAddressRefs.value[idx] = {
      cAddressAutocomplete: "",
      cAddress: "",
      cAddressCity: "",
      cAddressState: "",
      cAddressZip: ""
    };
  }

  // Update the selected carrier details
  carrierStore.localCarrierName[idx] = carrier.name;
  cAddressRefs.value[idx].cAddressAutocomplete = carrier.address.address1;
  cAddressRefs.value[idx].cAddress = carrier.address.rawAddress;
  cAddressRefs.value[idx].cAddressCity = carrier.address.city;
  cAddressRefs.value[idx].cAddressState = carrier.address.state;
  cAddressRefs.value[idx].cAddressZip = carrier.address.zip;
  filteredCarriers.value = [];
};

//filter for Intermediaries
const filteredIntermediaries = ref([]);

// Get intermediary data
const localIntermediaries = computed(
  () => intermediariesStore.getLocalIntermediaries
)

// Get intermediary data
const localIntermediaryName = computed(
  () => intermediariesStore.getLocalIntermediaryName
)

// Method to filter intermediary based on user input
const filterIntermediaries = (idx) => {
  const input = intermediariesStore.localIntermediaryName[idx];
  if (input) {
    filteredIntermediaries.value = intermediariesStore.getLocalIntermediaries.filter(intermediary => {
      return intermediary?.name?.toLowerCase().includes(input.toLowerCase()) || false;
    });
  } else {
    filteredIntermediaries.value = [];
  }
};

// Method to handle selecting a intermediary from the suggestions list
const selectIntermediary = (e, intermediary, idx) => {
  e.preventDefault();
  // Check if cAddressRefs[idx] exists, otherwise create an entry for it
  if (!gAddressRefs.value[idx]) {
    gAddressRefs.value[idx] = {
      gAddressAutocomplete: "",
      gAddress: "",
      gAddressCity: "",
      gAddressState: "",
      gAddressZip: ""
    };
  }

  // Update the selected Intermediary details
  intermediariesStore.localIntermediaryName[idx] = intermediary.name;
  gAddressRefs.value[idx].gAddressAutocomplete = intermediary.address.address1;
  gAddressRefs.value[idx].gAddress = intermediary.address.rawAddress;
  gAddressRefs.value[idx].gAddressCity = intermediary.address.city;
  gAddressRefs.value[idx].gAddressState = intermediary.address.state;
  gAddressRefs.value[idx].gAddressZip = intermediary.address.zip;
  filteredIntermediaries.value = [];
};

const feesDisplayStructure = {
  premium: "",
  policyFee: "",
  taxStampFee: "",
  brokerFee: ""
}

const mepValues = ref([0])
const handleEmptyInput = (idx) => {
  if (!mepValues.value[idx]) {
    mepValues.value[idx] = 0;
  }
}
const feeDisplayValues = ref([Object.assign({}, feesDisplayStructure)]);
const lastUpdated = ref([Object.assign({}, feesDisplayStructure)]);

const feeState = ref([
  {
    premium: 0,
    fees: {
      policyFee: 0,
      taxStampFee: 0,
      brokerFee: 0
    }
  }
]);

const handlePush = (pushFn) => {
  mepValues.value.push(0);
  showErrorList.value.push(false);
  errorMessages.value.push("");
  showWarningList.value.push(false);
  warningMessages.value.push("");
  feeDisplayValues.value.push(Object.assign({}, feesDisplayStructure));
  lastUpdated.value.push(Object.assign({}, feesDisplayStructure))
  feeState.value.push({
    premium: 0,
    fees: {
      policyFee: 0,
      taxStampFee: 0,
      brokerFee: 0
    }
  });

  pushFn({ premium: "" })
  gAddressRefs.value.push({
    gAddressAutocomplete: "",
    gAddressCity: "",
    gAddressState: "",
    gAddressZip: ""
  })
  cAddressRefs.value.push({
    cAddressAutocomplete: "",
    cAddressCity: "",
    cAddressState: "",
    cAddressZip: ""
  })
}

const handleRemove = (idx, removeFn) => {
  removeFn(idx);
  [gAddressRefs, cAddressRefs, feeDisplayValues, lastUpdated, feeState, showErrorList, errorMessages, showWarningList, warningMessages].forEach((array) => array.value.splice(idx, 1));
  carrierStore.removeCarrier(idx);
  intermediariesStore.removeIntermediary(idx);
}

const handleAmountInput = (event, idx, feeType) => {
  const rawValue = event.target.value.replace(/,/g, '');

  // Allow numbers and one decimal point
  const isValidInput = /^-?\d*\.?\d*$/.test(rawValue);
  if (!isValidInput) {
    // Revert to last valid value if invalid input
    feeDisplayValues.value[idx][feeType] = lastUpdated.value[idx][feeType];
    return;
  }

  const [integerPart, decimalPart] = rawValue.split('.');
  const formattedInteger = new Intl.NumberFormat("en-US").format(parseInt(integerPart, 10) || 0);
  let formattedValue = decimalPart !== undefined && decimalPart !== "" ? `${formattedInteger}.${decimalPart}` : formattedInteger;
  // Preserve trailing decimal or zeros if present
  if (rawValue.endsWith('.')) {
    formattedValue += '.';
  } else if (decimalPart && decimalPart.endsWith('0')) {
    formattedValue = `${formattedInteger}.${decimalPart}`;
  }

  // Update display and state values
  lastUpdated.value[idx][feeType] = formattedValue;
  feeDisplayValues.value[idx][feeType] = formattedValue;
  const parsedValue = parseFloat(rawValue);
  if (feeType === "premium") {
    feeState.value[idx][feeType] = parsedValue;
  } else {
    feeState.value[idx].fees[feeType] = parsedValue;
  }
};

const showWarningList = ref([false]);
const warningMessages = ref([""]);
const showErrorList = ref([false]);
const errorMessages = ref([""]);

// Method to handle Effective date input
const handleDateInput = (event, idx) => {
  const inputDate = new Date(event.target.value);
  const currentDate = new Date();
  currentDate.setMonth(currentDate.getMonth() + 3);
  if (inputDate > currentDate) {
    showWarningList.value[idx] = true;
    warningMessages.value[idx] = "Effective Date is more than 3 months from now."
  } else {
    showWarningList.value[idx] = false;
  }
};
</script>

<template>
  <div>
    <Form @submit="onSubmit" :initial-values="initialData" :validation-schema="schema">
      <FieldArray name="policies" v-slot="{ fields, push, remove }">
        <fieldset class="InputGroup" v-for="(field, idx) in fields" :key="idx">
          <div class="card mb-4 cardPavo boxShadow">
            <div class="card-header">
              <div class="float-start">Endorsement {{ idx + 1 }}</div>
              <div class="float-end">
                <div class="btn-link clickable" v-if="idx > 0" @click="() => handleRemove(idx, remove)">
                  <small class="text-white">Remove</small>
                </div>
              </div>
            </div>
            <div class="card-body">
              <div class="row">

                <!-- Warning Alert -->
                <div v-if="showWarningList[idx]" class="col-12 text-center">
                  <div class="alert alert-warning alert-dismissible fade show" role="alert">
                    <div><span style='font-weight: 600;'>{{ warningMessages[idx] }}</span></div>
                    <button type="button" class="btn-close" aria-label="Close"
                      @click="showWarningList[idx] = false"></button>
                  </div>
                </div>

                <!-- Error Alert -->
                <div v-if="showErrorList[idx]" class="col-12 text-center">
                  <div class="alert alert-danger alert-dismissible fade show" role="alert">
                    <div><span style='font-weight: 600;'>{{ errorMessages[idx] }}</span></div>
                    <button type="button" class="btn-close" aria-label="Close"
                      @click="showErrorList[idx] = false"></button>
                  </div>
                </div>

                <!-- Coverage Type - Now shows all LOBs like in createPolicy -->
                <div class="col-lg-4">
                  <ApplicationsSearchSelector :idx="idx" :array="sortLOBs(lineOfBusiness)" :label="`Coverage Type`"
                    :name="`policies[${idx}].lobUid`" :filterKey="'lobName'" :displayKey="'lobName'" :emitKey="'lobUid'"
                    :placeholder="'Search LOBs'" />
                </div>

                <!-- Policy Effective Date -->
                <div class="col-lg-4">
                  <div class="form-floating mb-3">
                    <Field type="date" :name="`policies[${idx}].effectiveDate`" :id="`effectiveDate_${idx}`"
                      class="form-control" @input="(event) => handleDateInput(event, idx)" placeholder />
                    <label :for="`effectiveDate_${idx}`">Policy Effective Date</label>
                    <ErrorMessage class="text-danger" :name="`policies[${idx}].effectiveDate`" />
                  </div>
                </div>

                <!-- Policy Term Months -->
                <div class="col-lg-4">
                  <div class="form-floating mb-3">
                    <Field type="number" :value="12" :name="`policies[${idx}].policyTerm`" :id="`policyTerm_${idx}`"
                      class="form-control" placeholder />
                    <label :for="`policyTerm_${idx}`">Policy Terms in Months</label>
                    <ErrorMessage class="text-danger" :name="`policies[${idx}].policyTerm`" />
                  </div>
                </div>

                <!-- Policy Premium -->
                <div class="col-lg-4 mb-3">
                  <div class="input-group">
                    <span class="input-group-text">$</span>
                    <div class="form-floating">
                      <input type="text" :name="`policies[${idx}].premium`" :id="`premium_${idx}`" class="form-control"
                        v-model="feeDisplayValues[idx].premium"
                        @input="(event) => handleAmountInput(event, idx, 'premium')" required />
                      <label :for="`premium_${idx}`">Policy Premium *</label>
                    </div>
                  </div>
                  <ErrorMessage class="text-danger" :name="`policies[${idx}].premium`" />
                </div>

                <!-- Taxes Fees -->
                <div class="col-lg-4 mb-3">
                  <div class="input-group">
                    <span class="input-group-text">$</span>
                    <div class="form-floating">
                      <input type="text" :name="`policies[${idx}].fees.taxStampFee`" :id="`taxStampFee_${idx}`"
                        class="form-control" v-model="feeDisplayValues[idx].taxStampFee"
                        @input="(event) => handleAmountInput(event, idx, 'taxStampFee')" required />
                      <label :for="`taxStampFee_${idx}`">Taxes *</label>
                    </div>
                  </div>
                  <ErrorMessage class="text-danger" :name="`policies[${idx}].fees.taxStampFee`" />
                </div>

                <!-- Policy Fees -->
                <div class="col-lg-4 mb-3">
                  <div class="input-group">
                    <span class="input-group-text">$</span>
                    <div class="form-floating">
                      <input type="text" :name="`policies[${idx}].fees.policyFee`" :id="`policyFee_${idx}`"
                        class="form-control" v-model="feeDisplayValues[idx].policyFee"
                        @input="(event) => handleAmountInput(event, idx, 'policyFee')" required />
                      <label :for="`policyFee_${idx}`">Policy Fees *</label>
                    </div>
                  </div>
                  <ErrorMessage class="text-danger" :name="`policies[${idx}].fees.policyFee`" />
                </div>

                <!-- Insurance Company -->
                <div class="col-lg-4">
                  <ApplicationsSearchSelector :idx="idx" :array="carriers" :name="`policies[${idx}].carrierUid`"
                    :filterKey="'name'" :displayKey="'name'" :emitKey="'carrier_uid'" :label="'Insurance Company'"
                    :placeholder="'Insurance Company'" :onChange="() => handleInput(idx, 'carrier')" />
                </div>

                <!-- Wholesaler Or General Agent -->
                <div class="col-lg-4">
                  <ApplicationsSearchSelector :idx="idx" :array="intermediaries"
                    :name="`policies[${idx}].intermediaryUid`" :filterKey="'name'" :displayKey="'name'"
                    :emitKey="'intermediary_uid'" :label="'Wholesaler Or General Agent'"
                    :placeholder="'Search Wholesaler or agent'" :onChange="() => handleInput(idx, 'wholesaler')" />
                </div>

                <!-- Broker Fees -->
                <div class="col-lg-4 mb-3">
                  <div class="input-group">
                    <span class="input-group-text">$</span>
                    <div class="form-floating">
                      <input type="text" :name="`policies[${idx}].fees.brokerFee`" :id="`brokerFee_${idx}`"
                        class="form-control" v-model="feeDisplayValues[idx].brokerFee"
                        @input="(event) => handleAmountInput(event, idx, 'brokerFee')" required />
                      <label :for="`brokerFee_${idx}`">Broker Fees *</label>
                    </div>
                  </div>
                  <ErrorMessage class="text-danger" :name="`policies[${idx}].fees.brokerFee`" />
                </div>

                <!-- Additional Insurance Company -->
                <div v-if="fields[idx].value.carrierUid === '1'" class="row">
                  <div class="col-lg-3 mb-3">
                    <div class="form-floating">
                      <Field type="text" :name="`policies[${idx}].carrier.name`" :id="`carrierName_${idx}`"
                        class="form-control" placeholder="Insurance Company"
                        v-model="carrierStore.localCarrierName[idx]" @input="filterCarriers(idx)" @focus="onFocus(idx)"
                        @blur="onBlur(idx)" autocomplete="off" />
                      <label :for="`carrierName_${idx}`" class="custom-floating-label">Insurance Company</label>
                    </div>
                    <!-- Display filtered carriers in dropdown -->
                    <div v-show="isFocused[idx] && filteredCarriers?.length" class="dropdown-menu show mt-2 ">
                      <div v-for="carrier in filteredCarriers" :key="carrier.uid" class="dropdown-item"
                        @click="(e) => selectCarrier(e, carrier, idx)">
                        {{ carrier.name }}
                      </div>
                    </div>
                    <ErrorMessage class="text-danger" :name="`policies[${idx}].carrier.name`" />
                  </div>

                  <div class="col-lg-3 mb-3">
                    <div class="form-floating">
                      <Field type="text" :name="`policies[${idx}].carrier.address.address1`"
                        :id="`carrieraddress_${idx}`" class="form-control" placeholder="Address"
                        v-model="cAddressRefs[idx].cAddress" />
                      <label :for="`cAddressAutocomplete`" class="custom-floating-label">Address</label>
                    </div>
                    <ErrorMessage class="text-danger" :name="`policies[${idx}].carrier.address.address1`" />
                  </div>

                  <div class="col-lg-2 mb-3">
                    <div class="form-floating">
                      <Field type="text" :name="`policies[${idx}].carrier.address.city`" :id="`carrierCity_${idx}`"
                        class="form-control" placeholder="City" v-model='cAddressRefs[idx].cAddressCity' />
                      <label :for="`carrierCity_${idx}`" class="custom-floating-label">City</label>
                    </div>
                    <ErrorMessage class="text-danger" :name="`policies[${idx}].carrier.address.city`" />
                  </div>

                  <div class="col-lg-2 mb-3">
                    <div class="form-floating">
                      <Field as="select" :name="`policies[${idx}].carrier.address.state`" :id="`carrierState_${idx}`"
                        class="form-select" v-model="cAddressRefs[idx].cAddressState">
                        <option v-for="(state, key) in UsaStates" :key="key" :value="state.value">
                          {{ state.text }}
                        </option>
                      </Field>
                      <label :for="`carrierState_${idx}`">State</label>
                    </div>
                    <ErrorMessage class="text-danger" :name="`policies[${idx}].carrier.address.state`" />
                  </div>

                  <div class="col-lg-2 mb-3">
                    <div class="form-floating">
                      <Field type="text" :name="`policies[${idx}].carrier.address.zip`" :id="`carrierZip_${idx}`"
                        class="form-control" placeholder="Zip Code" v-model="cAddressRefs[idx].cAddressZip" />
                      <label :for="`carrierZip_${idx}`" class="custom-floating-label">Zip Code</label>
                    </div>
                    <ErrorMessage class="text-danger" :name="`policies[${idx}].carrier.address.zip`" />
                  </div>
                </div>

                <!-- Additional Wholesaler Fields -->
                <div v-if="fields[idx].value.intermediaryUid === '1'" class="row">
                  <div class="col-lg-3 mb-3">
                    <div class="form-floating">
                      <Field type="text" :name="`policies[${idx}].intermediary.name`" :id="`wholesalerName_${idx}`"
                        class="form-control" placeholder="Wholesaler Or General Agent"
                        v-model="intermediariesStore.localIntermediaryName[idx]" @input="filterIntermediaries(idx)"
                        @focus="onFocus(idx)" @blur="onBlur(idx)" autocomplete="off" />
                      <label :for="`wholesalerName_${idx}`" class="custom-floating-label">Wholesaler Or General
                        Agent</label>
                    </div>
                    <!-- Display filtered intermediaries in dropdown -->
                    <div v-show="isFocused[idx] && filteredIntermediaries.length" class="dropdown-menu show mt-2">
                      <div v-for="intermediary in filteredIntermediaries" :key="intermediary.uid" class="dropdown-item"
                        @click="(e) => selectIntermediary(e, intermediary, idx)">
                        {{ intermediary.name }}
                      </div>
                    </div>
                    <ErrorMessage class="text-danger" :name="`policies[${idx}].intermediary.name`" />
                  </div>

                  <div class="col-lg-3 mb-3">
                    <div class="form-floating">
                      <Field type="text" :name="`policies[${idx}].intermediary.address.address1`"
                        :id="`wholesaleraddress_${idx}`" class="form-control" placeholder="Address"
                        v-model="gAddressRefs[idx].gAddress" />
                      <label :for="`gAddressAutocomplete`" class="custom-floating-label">Address</label>
                    </div>
                    <ErrorMessage class="text-danger" :name="`policies[${idx}].intermediary.address.address1`" />
                  </div>

                  <div class="col-lg-2 mb-3">
                    <div class="form-floating">
                      <Field type="text" :name="`policies[${idx}].intermediary.address.city`"
                        :id="`wholesalerCity_${idx}`" class="form-control" placeholder="City"
                        v-model='gAddressRefs[idx].gAddressCity' />
                      <label :for="`wholesalerCity_${idx}`" class="custom-floating-label">City</label>
                    </div>
                    <ErrorMessage class="text-danger" :name="`policies[${idx}].intermediary.address.city`" />
                  </div>

                  <div class="col-lg-2 mb-3">
                    <div class="form-floating">
                      <Field as="select" :name="`policies[${idx}].intermediary.address.state`"
                        :id="`wholesalerState_${idx}`" class="form-select" v-model="gAddressRefs[idx].gAddressState">
                        <option v-for="(state, key) in UsaStates" :key="key" :value="state.value">
                          {{ state.text }}
                        </option>
                      </Field>
                      <label :for="`wholesalerState_${idx}`">State</label>
                    </div>
                    <ErrorMessage class="text-danger" :name="`policies[${idx}].intermediary.address.state`" />
                  </div>

                  <div class="col-lg-2 mb-3">
                    <div class="form-floating">
                      <Field type="text" :name="`policies[${idx}].intermediary.address.zip`"
                        :id="`wholesalerZip_${idx}`" class="form-control" placeholder="Zip Code"
                        v-model="gAddressRefs[idx].gAddressZip" />
                      <label :for="`wholesalerZip_${idx}`" class="custom-floating-label">Zip Code</label>
                    </div>
                    <ErrorMessage class="text-danger" :name="`policies[${idx}].intermediary.address.zip`" />
                  </div>
                </div>

                <!-- Days to Cancel -->
                <div class="col-lg-4">
                  <div class="form-floating mb-3">
                    <Field :name="`policies[${idx}].daysToCancel`" :id="`daysToCancel_${idx}`" as="select"
                      class="form-select">
                      <option v-for="(option, key) in daysToCancel" :key="key" :value="option">
                        {{ option }}
                      </option>
                    </Field>
                    <label :for="`daysToCancel_${idx}`">Days to Cancel</label>
                    <ErrorMessage class="text-danger" :name="`policies[${idx}].daysToCancel`" />
                  </div>
                </div>

                <!-- Minimum Earned Premium-->
                <div class="col-lg-4 mb-3">
                  <div class="input-group">
                    <div class="form-floating">
                      <Field type="number" :name="`policies[${idx}].minimumEarnedPercent`"
                        :id="`minimumEarnedPercent_${idx}`" class="form-control" v-model="mepValues[idx]"
                        @blur="handleEmptyInput(idx)" @focus="handleFocus($event, idx)" placeholder required />
                      <label :for="`minimumEarnedPercent_${idx}`">Minimum Earned Premium *</label>
                    </div>
                    <span class="input-group-text">%</span>
                  </div>
                  <ErrorMessage class="text-danger" :name="`policies[${idx}].minimumEarnedPercent`" />
                </div>

                <!-- Policy Description -->
                <div class="col-lg-4 mb-3">
                  <div class="form-floating mb-3">
                    <Field as="textarea" :name="`policies[${idx}].description`" :id="`description_${idx}`"
                      class="form-control" placeholder required />
                    <label :for="`description_${idx}`">Description *</label>
                    <ErrorMessage class="text-danger" :name="`policies[${idx}].description`" />
                  </div>
                </div>

                <div class="col-lg-4 mb-3">
                  <div class="mb-3">
                    <p>Does the policy have?</p>
                    <label :for="`auditablePolicy_${idx}`">
                      <Field type="checkbox" :name="`policies[${idx}].auditablePolicy`" :id="`auditablePolicy_${idx}`"
                        :value="true" class="form-check-input" />
                      Auditable Policy
                    </label><br />
                    <label :for="`shortRateCancellation_${idx}`">
                      <Field type="checkbox" :name="`policies[${idx}].hasShortRateTerms`"
                        :id="`shortRateCancellation_${idx}`" :value="true" class="form-check-input" />
                      Short Rate Cancellation
                    </label><br />
                    <label :for="`pucDotAutoFilling_${idx}`">
                      <Field type="checkbox" :name="`policies[${idx}].hasFilings`" :id="`pucDotAutoFilling_${idx}`"
                        :value="true" class="form-check-input" />
                      PUC or DOT Auto Filling
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </fieldset>
        <div class="row">
          <button type="button" class="btn btn-link mb-3" @click="() => handlePush(push)">
            + Add Another Endorsement
          </button>
        </div>
      </FieldArray>

      <!-- Submit button -->
      <div class="col text-center">
        <button type="submit" id="submitApplicationEndorsement" class="btn btn-primary mt-2">
          Create Endorsement(s)
        </button>
      </div>
    </Form>
  </div>
</template>

<style scoped>
.custom-floating-label {
  color: rgba(var(--bs-body-color-rgb), .65);
  transform: scale(.85) translateY(-.5rem) translateX(.15rem);
}

.dropdown-menu {
  position: absolute;
  z-index: 1000;
  background: #fff;
  border: 1px solid #ccc;
  padding: 0;
  margin: 0;
  max-height: 200px;
  overflow-y: auto;
  width: 22%;
}

.dropdown-item {
  padding: 0.5rem;
  cursor: pointer;
  font-size: 12px;
}

.dropdown-item:hover {
  background: #f0f0f0;
  color: black;
}

.dropdown-menu[style*="display: block"] {
  display: block;
  opacity: 1;
  transition: opacity 0.3s ease;
}
</style>