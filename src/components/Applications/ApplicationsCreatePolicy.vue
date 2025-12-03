<!-- @format -->

<script setup>
import { computed, onBeforeMount, ref, watch, nextTick } from "vue";
import UsaStates from "@/assets/json/US-states.json";
import { getAddressByRef } from "@/utils/addressAutocomplete";
import {
  sortLOBs,
} from "@/utils/arraySortFind";
import { useApplicationStore } from "@/stores/applicationStore";
import { useIntermediaryStore } from "@/stores/intermediariesStore";
import { useCarrierStore } from "@/stores/carrierStore";
import { useLineOfBusinessStore } from "@/stores/lineOfBusinessStore";
import { Field, Form, ErrorMessage, FieldArray, useForm } from "vee-validate";
import * as yup from "yup";
import ApplicationsSearchSelector from "./ApplicationsSearchSelector.vue";
import {notifySlack, notifyEmail} from "@/utils/notifications";
import { storeToRefs } from "pinia";



// Loading Stores
const applicationStore = useApplicationStore();
const intermediariesStore = useIntermediaryStore();
const carrierStore = useCarrierStore()
const lobStore = useLineOfBusinessStore();



const { extractPdfsInfoResponsesQuotes } = storeToRefs(applicationStore);




// Fetch intermediaries and LOBs on component mount
onBeforeMount(() => {
  intermediariesStore.fetchIntermediaries();
  carrierStore.fetchCarriers()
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
)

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
      policyTerm: "",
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
    },
  ],
};

const formValues = ref(structuredClone(initialData));
const formKey = ref(0);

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
        premium: yup.mixed().required("").label("Policy Premium").typeError("Please enter the policy premium"),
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
          policyFee: yup.mixed().required().label("Policy Fees"),
          taxStampFee: yup.mixed().required().label("Taxes"),
          brokerFee: yup.mixed().required("").label("Broker Fees"),
        }),
        daysToCancel: yup.number().required().label("Days To Cancel").typeError("Please select days to cancel"),
        minimumEarnedPercent: yup
          .number()
          .required()
          .label("Minimum Earned Premium"),
        auditablePolicy: yup.bool(),
        hasShortRateTerms: yup.bool(),
        hasFilings: yup.bool(),
      })
    )
    .strict(),
});

// Open review and confirm
const openReviewInfo = () => {
  var confirmReviewBtn = document.getElementById("confirmReviewBtn");
  confirmReviewBtn.click();
};

// Gets form data on submit and post
async function onSubmit(formData) {
  let isValid = true;
  let hasNotFound = false;
  const slackNotifications  = [];

  formData.policies = await Promise.all(formData.policies.map(async (policy, idx) => {
    const lob = lineOfBusiness.value.find(
      (lob) => lob.lobUid === policy.lobUid
    );
    if (lob && lob.minimumEarnedPercent !== null) {
      if (policy.minimumEarnedPercent < parseFloat(lob.minimumEarnedPercent)) {
        isValid = false
        showErrorList.value[idx] = true;
        errorMessages.value[idx] = `Minimum Earned Percentage for ${lob.lobName} should be at least ${lob.minimumEarnedPercent}%`;
      } else {
        showErrorList.value[idx] = false;
      }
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
    };
  })); 
  
  if (isValid) {
    // Save insured information
    applicationStore.savePolicyData(formData.policies);
    // Sends notifications if aply
    if (slackNotifications.length > 0) {      
      for (const { entryType, name } of slackNotifications) {
        await notifySlack(entryType, name);
        await notifyEmail(entryType, name);
      }
    }  
    // after validations and submit open the next option
    openReviewInfo();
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
  const isValidInput = /^\d*\.?\d*$/.test(rawValue);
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
// Validates and cleans a field to allow only positive integers
const handleIntegerInput = (event, idx) => {
  // remove negative signs and periods
  event.target.value = event.target.value.replace(/[-.]/g, '');
  
  // Allow only positive integers
  const rawValue = event.target.value;
  const isValid = /^\d+$/.test(rawValue);

  if (!isValid && rawValue !== "") {
    // if invalid, delete the last character entered
    event.target.value = rawValue.replace(/\D/g, '');
  }
};
// Block unauthorized characters to Policy Terms in Months field
const blockInvalidKeys = (event) => {
  const invalidKeys = ['-', '+', 'e', 'E', '.'];
  if (invalidKeys.includes(event.key)) {
    event.preventDefault();
  }
};
// Block unauthorized characters to Minimum Earned Premium field
const blockInvalidKeysMinimum = (event) => {
  const invalidKeys = ['-', '+', 'e', 'E'];
  if (invalidKeys.includes(event.key)) {
    event.preventDefault();
  }
};


const { setFieldValue, values} = useForm();

const norm = (s) => (s ?? "").toString().trim().toLowerCase();

function findLobUidByCoverage(coverage) {
  const cov = norm(coverage);
  const lob = lineOfBusiness.value?.find((l) => norm(l.lobName) === cov);
  return lob ? String(lob.lobUid) : "";
}
function findCarrierUidByName(name) {
  const nm = norm(name);
  const found = carriers.value?.find((c) => norm(c.name) === nm);
  return found ? String(found.carrier_uid ?? found.carrierUid ?? "") : "";
}
function findIntermediaryUidByName(name) {
  const nm = norm(name);
  const found = intermediaries.value?.find((i) => norm(i.name) === nm);
  return found ? String(found.intermediary_uid ?? found.intermediaryUid ?? "") : "";
}
function asNumber(n, fallback = 0) {
  const v = Number(n);
  return Number.isFinite(v) ? v : fallback;
}
function asDateISO(d) {
  if (!d) return "";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "";
  const yyyy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
function fmtMoneyDisplay(n) {
  const num = Number(n);
  if (!Number.isFinite(num)) return "";
  return new Intl.NumberFormat("en-US").format(num);
}

function mapQuoteToPolicy(quote) {
  const lobUid = findLobUidByCoverage(quote.coverage_type);
  const carrierUid = findCarrierUidByName(quote.insurance_company_name);
  const intermediaryUid = findIntermediaryUidByName(quote.wholesaler_or_ga_name);

  return {
    carrierUid,
    lobUid,
    effectiveDate: asDateISO(quote.effective_date),
    policyTerm: asNumber(quote.terms_months, 12),
    premium: asNumber(quote.policy_premium_amount, 0),
    fees: {
      policyFee: asNumber(quote.fee_amount, 0),
      taxStampFee: asNumber(quote.tax_amount, 0),
      brokerFee: asNumber(quote.broker_fee_amount, 0),
    },
    daysToCancel: asNumber(quote.days_to_cancel, 30),
    minimumEarnedPercent: asNumber(
      quote.minimum_earned_premium_percentage ??
        quote.minimum_earned_percentage ??
        quote.minimumEarnedPercent,
      0
    ),
    auditablePolicy: false,
    hasShortRateTerms: false,
    hasFilings: false,
    intermediaryUid,

  };
}

function rebuildLocalArraysFromPolicies(policies) {
  feeDisplayValues.value = policies.map((p) => ({
    premium: fmtMoneyDisplay(p.premium),
    policyFee: fmtMoneyDisplay(p.fees.policyFee),
    taxStampFee: fmtMoneyDisplay(p.fees.taxStampFee),
    brokerFee: fmtMoneyDisplay(p.fees.brokerFee),
  }));
  lastUpdated.value = policies.map((_, i) => ({ ...feeDisplayValues.value[i] }));
  feeState.value = policies.map((p) => ({
    premium: Number(p.premium) || 0,
    fees: { policyFee: Number(p.fees.policyFee) || 0, taxStampFee: Number(p.fees.taxStampFee) || 0, brokerFee: Number(p.fees.brokerFee) || 0 },
  }));
  mepValues.value = policies.map((p) => Number(p.minimumEarnedPercent) || 0);

  showWarningList.value = policies.map(() => false);
  warningMessages.value = policies.map(() => "");
  showErrorList.value = policies.map(() => false);
  errorMessages.value = policies.map(() => "");

  gAddressRefs.value = policies.map(() => ({ gAddressAutocomplete: "", gAddress: "", gAddressCity: "", gAddressState: "", gAddressZip: "" }));
  cAddressRefs.value = policies.map(() => ({ cAddressAutocomplete: "", cAddress: "", cAddressCity: "", cAddressState: "", cAddressZip: "" }));

}

// Watcher que arma el formulario desde las quotes
watch(
  [extractPdfsInfoResponsesQuotes, lineOfBusiness, carriers, intermediaries],
  async ([quotes, lobs, carrs, inters]) => {
    const ready = Array.isArray(quotes) && quotes.length > 0 && Array.isArray(lobs) && Array.isArray(carrs) && Array.isArray(inters);
    if (!ready) return;

    const policies = quotes.map((q) => mapQuoteToPolicy(q));
    rebuildLocalArraysFromPolicies(policies);

    formValues.value = { policies };
    formKey.value += 1;

    // Forzar valores en vee-validate (para que ApplicationsSearchSelector quede con la selección)
    await nextTick();
    policies.forEach((p, i) => {
      if (p.carrierUid !== "1") {
        setFieldValue(`policies[${i}].carrierUid`, String(p.carrierUid || ""));
      }
      if (p.intermediaryUid !== "1") {
        setFieldValue(`policies[${i}].intermediaryUid`, String(p.intermediaryUid || ""));
      }
      setFieldValue(`policies[${i}].lobUid`, String(p.lobUid || ""));
      setFieldValue(`policies[${i}].effectiveDate`, p.effectiveDate || "");
      setFieldValue(`policies[${i}].policyTerm`, Number(p.policyTerm || 12));
      setFieldValue(`policies[${i}].daysToCancel`, Number(p.daysToCancel || 30));
      setFieldValue(`policies[${i}].minimumEarnedPercent`, Number(p.minimumEarnedPercent || 0));
    });


    await nextTick();
  },
  { immediate: true }
);


const handleLobChange = (idx, selected) => {
  const toScalarId = (v) =>
    Array.isArray(v)
      ? String(v[0] ?? "")
      : typeof v === "object"
      ? String(v.lobUid ?? v.value ?? "")
      : String(v ?? "");

  setFieldValue(`policies[${idx}].lobUid`, toScalarId(selected));
};

</script>

<template>
  <div>
    <Form :key="formKey" @submit="onSubmit" :initial-values="formValues" :validation-schema="schema">
      <FieldArray name="policies" v-slot="{ fields, push, remove }">
        <fieldset class="InputGroup" v-for="(field, idx) in fields" :key="idx">
          <div class="card mb-4 cardPavo boxShadow">
            <div class="card-header">
              <div class="float-start">Policy {{ idx + 1 }}</div>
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

                <div class="col-lg-4">
                  <ApplicationsSearchSelector
                    :idx="idx"
                    :array="sortLOBs(lineOfBusiness)"
                    :label="`Coverage Type`"
                    :name="`policies[${idx}].lobUid`"
                    :filterKey="'lobName'"
                    :displayKey="'lobName'"
                    :emitKey="'lobUid'"
                    :placeholder="'Search LOBs'"
                    :value="String(values.policies?.[idx]?.lobUid ?? '')"
                    :onChange="(selected) => handleLobChange(idx, selected)"  
                  />

                    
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
                    <Field type="number" min="0" step="1" inputmode="numeric" :value="12" :name="`policies[${idx}].policyTerm`" :id="`policyTerm_${idx}`"
                      class="form-control" placeholder 
                      @keydown="blockInvalidKeys" 
                      @input="(event) => handleIntegerInput(event, idx)" />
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
                        @input="(event) => handleAmountInput(event, idx, 'premium')" />
                      <label :for="`premium_${idx}`">Policy Premium</label>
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
                        @input="(event) => handleAmountInput(event, idx, 'taxStampFee')" />
                      <label :for="`taxStampFee_${idx}`">Taxes</label>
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
                        @input="(event) => handleAmountInput(event, idx, 'policyFee')" />
                      <label :for="`policyFee_${idx}`">Policy Fees</label>
                    </div>
                  </div>
                  <ErrorMessage class="text-danger" :name="`policies[${idx}].fees.policyFee`" />
                </div>

                <!-- Insurance Company -->
                <div class="col-lg-4">
                  <ApplicationsSearchSelector 
                    :idx="idx" :array="carriers" 
                    :name="`policies[${idx}].carrierUid`"
                    :filterKey="'name'" 
                    :displayKey="'name'" 
                    :emitKey="'carrier_uid'" 
                    :label="'Insurance Company'"
                    :placeholder="'Insurance Company'" 
                    :value="String(values.policies?.[idx]?.carrierUid ?? '')"   
                    :onChange="() => handleInput(idx, 'carrier')" 
                    />
                </div>

                <!-- Wholesaler Or General Agent -->
                <div class="col-lg-4">
                  <ApplicationsSearchSelector 
                    :idx="idx" 
                    :array="intermediaries"
                    :name="`policies[${idx}].intermediaryUid`" 
                    :filterKey="'name'" 
                    :displayKey="'name'"
                    :emitKey="'intermediary_uid'" 
                    :label="'Wholesaler Or General Agent'"
                    :placeholder="'Search Wholesaler or agent'" 
                    :value="String(values.policies?.[idx]?.intermediaryUid ?? '')" 
                    :onChange="() => handleInput(idx, 'wholesaler')" />
                </div>

                <!-- Broker Fees -->
                <div class="col-lg-4 mb-3">
                  <div class="input-group">
                    <span class="input-group-text">$</span>
                    <div class="form-floating">
                      <input type="text" :name="`policies[${idx}].fees.brokerFee`" :id="`brokerFee_${idx}`"
                        class="form-control" v-model="feeDisplayValues[idx].brokerFee"
                        @input="(event) => handleAmountInput(event, idx, 'brokerFee')" />
                      <label :for="`brokerFee_${idx}`">Broker Fees</label>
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
                      <Field type="number" min="0" :name="`policies[${idx}].minimumEarnedPercent`"
                        :id="`minimumEarnedPercent_${idx}`" class="form-control" v-model="mepValues[idx]"
                        @blur="handleEmptyInput(idx)" @focus="handleFocus($event, idx)" placeholder 
                        @keydown="blockInvalidKeysMinimum" />
                      <label :for="`minimumEarnedPercent_${idx}`">Minimum Earned Premium</label>
                    </div>
                    <span class="input-group-text">%</span>
                  </div>
                  <ErrorMessage class="text-danger" :name="`policies[${idx}].minimumEarnedPercent`" />
                </div>

                <div class="col-lg-4">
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
            + Add Another Policy
          </button>
        </div>
      </FieldArray>

      <!-- Submit button -->
      <div class="col text-center">
        <button type="submit" id="submitApplicationPolicy" class="btn btn-primary mt-2">
          Save & Review <i class="bi bi-arrow-bar-down"></i>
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