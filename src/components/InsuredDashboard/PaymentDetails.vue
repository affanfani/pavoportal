<script setup>
import { useInsuredStore } from "@/stores/insuredStore";
import { useApplicationStore } from "@/stores/applicationStore";
import MainLoading from "@/components/Loaders/MainLoading.vue";
import PaymentLoader from "@/components/Loaders/PaymentLoader.vue";
import SignatureLoader from "@/components/Loaders/SignatureLoader.vue";
import PaymentSucceed from "@/components/InsuredDashboard/PaymentSucceed.vue";
import PaymentIssue from "@/components/InsuredDashboard/PaymentIssue.vue";
import capital from "@/assets/img/capital.png";
import stetson from "@/assets/img/stetson.png";
import agile from "@/assets/img/agile.png";
import input1 from "@/assets/img/input1.png";
import siuprem from "@/assets/img/siuprem.png";
import firstlink from "@/assets/img/firstlink.png";
import SignaturesForm from "@/components/Signatures/SignaturesForm.vue";
import { useToastStore } from "@/stores/toastStore";
import { useFileUploadStore } from "@/stores/fileUploadStore";
import { formatCurrency } from "@/utils/format";
import { ref, onBeforeMount, computed, watch, watchEffect ,onMounted, onBeforeUnmount} from "vue";
import { useRoute } from "vue-router";
import { Form, Field, ErrorMessage } from "vee-validate";
import cardValidator from "card-validator";
import * as yup from "yup";
import { defineProps } from 'vue';
import GenericLoader from "@/components/Loaders/GenericLoader.vue";
import PayemntFirstLink from './PaymentFirstLink.vue'

// Loading Stores
const insuredStore = useInsuredStore();
const applicationStore = useApplicationStore();
const fileUpload = useFileUploadStore();
const toastStore = useToastStore();
const props = defineProps({
  makePayment: {
    type: Boolean,
    default: false
  },
  setupAutoPay: {
    type: Boolean,
    default: false
  },
  usePaymentLoader: {
    type: Boolean,
    default: false
  },
  paidBy: {
    type: String,
    default: ""
  },
  source:{
    type: String,
    default: ""
  }
});

// load route data
const route = useRoute();

// Get application Payment data
const paymentData = computed(() => insuredStore.getApplicationPaymentData);
const applicationData = computed(
  () => applicationStore.getApplicationDetailsData
);
const customPaymentData = computed(() => insuredStore.getApplicationCustomPaymentData);

const renderWidget = ref(paymentData.value.provider === "FIRSTLink");
// Payemnt Proccessed Status
const paymentProccessed = ref();
const postdate = ref()
const showFirstLinkModal = ref(false);
const firstLinkMessage = ref("");
const paymentError = ref(false);
const paymentErrorMessage = ref("");
const showPaymentError = ref(false);
const canShowPayment = ref(false);
const signatureData = ref({
  fullName: null,
  jobTitle: null,
  signatureFile: null,
});

// Processing Payment loader
const procesingPayment = ref(false);
const showPaymentLoader = ref(false);
const procesingSignature = ref(false);
const showSignatureLoader = ref(false);

// Mapping payment options to their corresponding data keys
const paymentOptionMap = {
  totalAmount: 'totalAmount',
  downAmount: 'downAmount',
  monthlyDownAmount: 'monthlyDownAmount',
  lateAmount: 'lateAmount',
  monthlyAmount: 'monthlyAmount',
};

// Payment Values
const ccPayment = ref({
  amount: 0,
  fee: 0,
  total: 0,
});
const achPayment = ref({
  amount: 0,
  fee: 0,
  total: 0,
});

// Autopay Values
const ccAutopay = ref({
  amount: 0,
  fee: 0,
  total: 0,
});
const achAutopay = ref({
  amount: 0,
  fee: 0,
  total: 0,
});

// Helper function to update payment details
const updatePayments = (data) => {
  ccPayment.value.amount = data.amount;
  ccPayment.value.fee = data.ccFee;
  ccPayment.value.total = data.amount + data.ccFee;

  achPayment.value.amount = data.amount;
  achPayment.value.fee = data.achFee;
  achPayment.value.total = data.amount + data.achFee;
};

// Signatures Form Ref
const signaturesFormRef = ref(null);

const status = ref("quoteAccepted");

// Payment Method (Card or ACH)
const payMethod = ref("CC");

// Payment Type (Recurring or One Time)
const paymentType = ref("down_payment");

const paymentOption = ref("")
const customAmountEntered = ref(null);
const cardloader = ref(false);

const debouncedInput = ref('')
let debounceTimer = null;
const debounceHandleinput = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    debouncedInput.value = customAmountEntered.value
    if (debouncedInput.value) {
      cardloader.value = true;
      insuredStore.getPaymentdata(route.params.uid, debouncedInput.value);
      setTimeout(() => {
        cardloader.value = false;
      }, 15000)
    }
  }, 3000)
}

watchEffect(() => {
  return () => clearTimeout(debounceTimer);
});

watch([paymentOption, paymentData], ([newPaymentOption, newPaymentData]) => {
  console.log("Payment Option:", newPaymentOption);
  
  paymentType.value = newPaymentData.payment_details.current_amount_due_type;
  
  if (paymentOption.value === '') {
    if ((paymentType.value === 'down_payment' || paymentType.value === 'down_payment_plus') && newPaymentData.status === 'activated') {
      paymentOption.value = 'monthlyAmount';
    } else if (paymentType.value === 'down_payment' || paymentType.value === 'down_payment_plus' || paymentType.value === 'endorsement_down_payment') {
      paymentOption.value = 'downAmount';
    } else if (paymentType.value === 'late_payment') {
      paymentOption.value = 'lateAmount';
    } else if (paymentType.value === 'monthly_payment') {
      paymentOption.value = 'monthlyAmountDue';
    } 
  }

  if (paymentType.value != 'down_payment' && paymentType.value != 'down_payment_plus') {
    canShowPayment.value = true;
    window.handleAutopayCC = (result) => {
      handleWidgetCallback(result);
    };
    console.log("AutoPayCC enabled");
  }
}, { immediate: true });

// Validation Schema for Credit Card
const validationSchemaCard = yup.object({
  paymentData: yup.object({
    card: yup.object({
      name: yup.string().required().label("Name On Card"),
      // number: yup.string().min(10).required().label("Credit Card Number"),
      number: yup.string().required('Credit Card number is required!').test({
        name: 'paymentData.card.number',
        test(value, ctx) {
          if (!cardValidator.number(value).isValid) {
            return ctx.createError({ message: 'Credit card number is invalid!' })
          }
          return true
        }
      }),
      month: yup.string().min(2).required().label("Month (MM)"),
      year: yup.string().min(4).required().label("Year (YYYY)"),
      cvc: yup.string().required('CVC is required!').test({
        name: 'paymentData.card.cvc',
        test(value, ctx) {
          if (!cardValidator.cvv(value).isValid) {
            return ctx.createError({ message: 'CVC is invalid!' })
          }
          return true
        }
      }),
      zip: yup.string().required('Postal Code is required!').test({
        name: 'paymentData.card.zip',
        test(value, ctx) {
          if (!cardValidator.postalCode(value).isValid) {
            return ctx.createError({ message: 'PostalCode is invalid!' })
          }
          return true
        }
      }),
      save: yup.bool().optional(),
    }),
  }),
});


const handleDownloadQuote = (url) => {
  window.open(url, "_blank");
};

// Validation Schema for ACH
const validationSchemaAch = yup.object({
  paymentData: yup.object({
    ach: yup.object({
      accountHolder: yup.string().required().label("Bank Account Holder"),
      routingNumber: yup.string().required().label("Routing Number"),
      accountNumber: yup.string().required().label("Account Number"),
      confirmAccountNumber: yup
        .string()
        .required()
        .oneOf(
          [yup.ref("accountNumber"), null],
          "Account Number does not match"
        )
        .label("Confirm Account Number"),
      save: yup.bool().optional(),
    }),
  }),
});

// Get Image URL based on provider short name
const getImageUrl = (providerShortName) => {
  switch (providerShortName) {
    case "capital":
      return capital;
    case "stetson":
      return stetson;
    case "agile":
      return agile;
    case "input1":
      return input1;
    case "siuprem":
      return siuprem;
    case "FIRSTLink":
      return firstlink;
    default:
      return "";
  }
};

// Setting the payment type value
const setPaymentType = (type) => {
  paymentType.value = type;
};

const handleSignatureSubmit = async () => {
  try {
    const result = await validateSubmission();
    if (result) {
      signatureData.value.fullName = signaturesFormRef.value.fullName;
      signatureData.value.jobTitle = signaturesFormRef.value.jobTitle;
      signatureData.value.signatureFile = await signaturesFormRef.value.getSignatureFile();
      canShowPayment.value = true;
    }
  } catch (e) {
    console.error("Signature failed:", e);
  }
};

// Method to open FIRST widget
const openPaymentWidget = async () => {
  let signatureFile = null;
  let signerFullName = null;
  let signerJobTitle = null;
  if (
    signatureData &&
    paymentData.value.status === 'quoteAccepted' &&
    !paymentData.value.pfa_signed &&
    props.paidBy === paymentData.value.insured.contact.email
  ) {
    try {
      signatureFile = signatureData.value.signatureFile;
      signerFullName = signatureData.value.fullName;
      signerJobTitle = signatureData.value.jobTitle;
      if (!signatureFile) {
        console.error("Failed to retrieve signature file: signatureFile is null or undefined");
        toastStore.showToastNotification(
          "Signature Error",
          "Unable to retrieve signature file. Please try again or contact support at hello@pavoinsure.com"
        );
        return;
      }
    } catch (error) {
      console.error("Error retrieving signature file:", error);
      toastStore.showToastNotification(
        "Signature Error",
        "An error occurred while retrieving the signature file. Please try again or contact support at hello@pavoinsure.com"
      );
      return;
    }
  }

  let policyId;
  let options;

  const amount = (
    customAmountEntered.value ||
    paymentData.value?.payment_details?.current_amount_due?.amount ||
    0
  ).toFixed(2);

  if (paymentData.value?.payment_details?.current_amount_due_type === "down_payment" || paymentData.value?.payment_details?.current_amount_due_type === "down_payment_plus") {
    const quotesInfo = paymentData.value?.payment_details?.quotes;
    for (const quote of quotesInfo) {
      if (quote.quote_uid == paymentData.value?.payment_details?.quote_uid) {
        policyId = quote.quote_number;
        break;
      }
    }
    if (!policyId) {
      console.error("No quote number available for policyId");
      toastStore.showToastNotification(
        "Payment Error",
        "We could not find a valid quote number for this payment."
      );
      return;
    }
    if(paymentData.value?.payment_details?.current_amount_due_type === "down_payment"){
      options = {
        amount: amount,
        policyId: policyId,
        clientInformation: {
          email: paymentData.value.insured?.contact?.email || ""
        },
        custom: {
          programcode: "G03306", 
          pif: "0.00",
          dp: paymentData.value?.payment_details?.current_amount_due?.amount?.toFixed(2) || "0.00",
          pmt: paymentData.value?.monthlyAmount?.amount?.toFixed(2) || "0.00"
        }
      };
    }
    if(paymentData.value?.payment_details?.current_amount_due_type === "down_payment_plus"){
      options = {
        amount: amount,
        policyId: policyId,
        clientInformation: {
          email: paymentData.value.insured?.contact?.email || ""
        },
        custom: {
          programcode: "G03306", 
          pif: "0.00",
          dp: paymentData.value?.payment_details?.financing_details?.down_payment?.toFixed(2) || "0.00",
          pmt: paymentData.value?.payment_details?.financing_details?.monthly_payment?.toFixed(2) || "0.00"
        }
      };
    }
  } else {
    policyId = paymentData.value?.payment_details?.account_number
      ? `900-${paymentData.value.payment_details.account_number}`
      : null;

    if (!policyId) {
      console.error("No account number available for policyId");
      toastStore.showToastNotification(
        "Payment Error",
        "We could not find a valid account number for this payment."
      );
      return;
    }

    options = {
      amount: amount,
      policyId: policyId,
      clientInformation: {
        email: paymentData.value.insured?.contact?.email || ""
      }
    };
  }

  console.log("Opening Payment Widget with options:", options);

  // Check if widget is ready
  if (window.acordEmbed) {
    window.acordEmbed.open(options, (result) => handleWidgetCallback(result, signatureFile, signerFullName, signerJobTitle)); 
  } else {
    console.error("Widget not loaded yet.");
    toastStore.showToastNotification(
      "Widget Error",
      "Payment widget is not available. Please try again later."
    );
  }
};

const openAutopayWidget = async () => {
  console.log("Opening Autopay Widget...");
  console.log("Payment Data:", paymentData.value);

  if (window.acordEmbed) {
    window.acordEmbed.open((result) => {
      console.log("Autopay Widget Result:", result);
      if (result.success) {
        handlePaymentWidget(result);
      } else {
        console.error("Autopay Widget failed:", result.error);
      }
    });
  } else {
    console.error("AcordPay widget is not initialized.");
    toastStore.showToastNotification(
      "Widget Error",
      "Autopay widget is not available right now."
    );
  }
}

// Callback function to handle widget result
const handleWidgetCallback = async (result, signatureFile, signerFullName, signerJobTitle) => {
  if (result.status === "SUCCESS" || result.token === "SUCCESS") {
    procesingPayment.value = true;
    showPaymentLoader.value = true;
    const paymentPayload = {
      applicationUid: route.params.uid,
      paymentType: paymentType.value,
      paymentMethod: payMethod.value,
      autopay: props.setupAutoPay
    };
    if (customAmountEntered.value !== null) {
      paymentPayload.customAmount = customAmountEntered.value;
    }
    if (props.setupAutoPay) {
      paymentPayload["firstCcRecurring"] = true;
    } else {
      paymentPayload["firstCc"] = true;
      paymentPayload["transactionId"] = result.transactionId;
    }
    paymentPayload["paid_amount"] = paymentData.value?.payment_details?.current_amount_due?.amount;

    const quotesInfo = paymentData.value?.payment_details?.quotes;
    for (const quote of quotesInfo) {
      if (quote.quote_uid == paymentData.value?.payment_details?.quote_uid) {
        paymentPayload["quote_uid"] = quote.quote_uid;
        break;
      }
    }
    
    await submitPaymentData(paymentPayload, signatureFile, signerFullName, signerJobTitle);
  } else if (result.status === "ERROR") {
    console.error("Payment failed:", result.message);
    toastStore.showToastNotification(
      "Payment Error",
      `Payment failed: ${result.message}`
    );

  } else if (result.status === "CANCEL") {
    console.log("Payment was cancelled.");
    toastStore.showToastNotification(
      "Payment Error",
      `Payment Canceled: ${result.message}`
    );
  }
};

onBeforeUnmount(() => {
  delete window.handleAutopayCC;
});

const submitPaymentData = async (paymentData, signatureFile, signerFullName, signerJobTitle) => {
    const paymentResponse = await insuredStore.submitPayment(paymentData);
    paymentProccessed.value = paymentResponse.success;
    postdate.value = paymentResponse.post_date;

    if (paymentProccessed.value) {
      if (
        ((status.value === 'quoteAccepted' && !customPaymentData.value.pfa_signed && signatureFile)
        ||
        (
          signaturesFormRef.value
        )) && props.paidBy === customPaymentData.value.insured.contact.email
      ) {
        procesingSignature.value = true;
        showSignatureLoader.value = true;

        // upload Signature File
        const signFileName = await fileUpload.uploadFile(signatureFile);

        // attach signature to Insure
        const signUploaded = await fileUpload.uploadSignInsured(
          signFileName,
          route.params.uid,
          customPaymentData.value.quote_uid_to_sign,
          signerFullName,
          signerJobTitle
        );

        if (signFileName === null || signUploaded !== true) {
          toastStore.showToastNotification(
            "Signature Error",
            "We are having issues with your Signature. Please reload and try again, if issues continue, contact us at hello@pavoinsure.com"
          );
        }

        procesingSignature.value = false;
        showSignatureLoader.value = false;
      }

      if ((props.makePayment || props.setupAutoPay) && paymentProccessed.value) {
        if (customPaymentData.value.provider?.toLowerCase() === "firstlink" && paymentData.paymentMethod === "ACH") {
          const formattedDate = new Date(postdate.value).toISOString().split("T")[0];
          firstLinkMessage.value =
            `<br>The Total Payment Amount will be deducted from your bank account in 1-2 business days.<br>` +
            `Scheduled Post Date: ${formattedDate}`;

          showFirstLinkModal.value = true;
          showPaymentLoader.value = false;
          procesingPayment.value = false;
          return;
        }
        window.location.reload();
      }
    }

    if (!paymentProccessed.value || !props.usePaymentLoader) {
      toastStore.showToastNotification(
        "Payment Error",
        `Payment was not processed successfully. ` + paymentResponse.message
      );
      paymentErrorMessage.value = paymentResponse.message;
      showPaymentError.value = true;
      showPaymentLoader.value = false;
    }
    if (paymentResponse.error) {
      paymentError.value = true;
    }

    procesingPayment.value = false;
  }

const confirmFirstLink = () => {
  showFirstLinkModal.value = false;
  procesingPayment.value = true;
  window.location.reload();
};

const validateSubmission = async () => {
    if (
      ((status.value === 'quoteAccepted' && !customPaymentData.value.pfa_signed && signaturesFormRef.value)
      ||
      (
        signaturesFormRef.value
      )) && props.paidBy === paymentData.value.insured.contact.email
    ) {
      if (!(await signaturesFormRef.value.signatureCheck())) {
        return false;
      }
    }
    return true;
}


// Gets form data on submit and post
const onSubmit = async (formData) => {
  
  if (!(await validateSubmission())){
    return 
  }

  let signatureFile = null;
  let signerFullName = null;
  let signerJobTitle = null;
  // Get Signature File
  if (signaturesFormRef.value) {
    signatureFile = await signaturesFormRef.value.getSignatureFile();
    signerFullName = signaturesFormRef.value.fullName;
    signerJobTitle = signaturesFormRef.value.jobTitle;
  }

  const paymentData = {
    applicationUid: route.params.uid,
    quoteUid: customPaymentData.value.payment_details.quote_uid,
    paymentType: paymentType.value,
    paymentMethod: payMethod.value,
    notes: formData.paymentData.notes,
    autopay: props.setupAutoPay,
    paidBy: props.paidBy,
  };

  // Check if there is custom amount
  if (paymentOption.value === 'customAmount') {
    paymentData.paidAmount = customAmountEntered.value;
  } else if (paymentOption.value === 'monthlyAmount') {
    // Set payment type to monthly_payment if monthlyAmount is selected as option
    // In other cases, we just use the paymentType from paymentData
    paymentData.paymentType = 'monthly_payment';
    paymentData.paidAmount = customPaymentData.value.payment_details.amount_due.amount; // This is the monthly payment due
  } else {
    paymentData.paidAmount = customPaymentData.value.payment_details.current_amount_due.amount; // This is the current amount due, which can be different from the monthly payment due
  }

  // Set processing to true
  procesingPayment.value = true;
  showPaymentLoader.value = true;

  // Check if payment method is Credit Card
  if (payMethod.value == "CC") {
    paymentData["creditCard"] = {
      accountHolder: formData.paymentData.card.name,
      cardNumber: formData.paymentData.card.number,
      cvc: formData.paymentData.card.cvc,
      expirationMonth: formData.paymentData.card.month,
      expirationYear: formData.paymentData.card.year,
      zipCode: formData.paymentData.card.zip,
    };
    // Else save ACH information
  } else {
    paymentData["bankAccount"] = {
      accountHolder: formData.paymentData.ach.accountHolder,
      accountNumber: formData.paymentData.ach.accountNumber,
      routingNumber: formData.paymentData.ach.routingNumber,
      accountType: "PersonalChecking",
    };
  }
  await submitPaymentData(paymentData, signatureFile ,signerFullName, signerJobTitle)
};

onBeforeMount(() => {
  // get uid from param and load application data
  insuredStore.getPaymentdata(route.params.uid);
});
</script>

<template>
  <div>
    <div class="card mt-4 mb-5 boxShadow cardPavo">
      <h5 class="card-header">
        <div class="float-start" v-if="props.makePayment">Make Payment</div>
        <div class="float-start" v-else-if="props.setupAutoPay">Setup Autopay</div>
        <div class="float-start" v-else>Payment Details</div>
      </h5>

      <div v-if="showPaymentError" class="col-12 text-center">
        <div class="alert alert-danger alert-dismissible fade show" role="alert">
          <div><span style='font-weight: 600;'>{{paymentErrorMessage}}</span></div>
          <button type="button" class="btn-close" aria-label="Close" @click="showPaymentError=false"></button>
        </div>
      </div>
      <!-- Show Loader while getting data -->
      <MainLoading v-if="!paymentData && paymentData != false" />

      <!-- Show Loader while getting data -->
      <PaymentLoader v-else-if="procesingPayment || showPaymentLoader" />

      <!-- Show Loader while getting data -->
      <SignatureLoader v-else-if="procesingSignature || showSignatureLoader" />

      <!-- Payment Succeed  -->
      <PaymentSucceed v-else-if="paymentProccessed && !props.setupAutoPay && !props.makePayment"
        :paymentType="paymentType" />

      <!-- Payment Issue  -->
      <PaymentIssue v-else-if="paymentError" />

      <!-- When getting data show -->
      <div class="card-body py-4"  style="text-align:center;" v-else-if="!showFirstLinkModal">
        <button 
          v-if="
            (paymentData.payment_details.current_amount_due_type === 'down_payment' || paymentData.payment_details.current_amount_due_type === 'down_payment_plus' || paymentData.payment_details.current_amount_due_type === 'endorsement_down_payment') &&
            !paymentData.pfa_signed && (
              paymentOption === 'lateAmount' || paymentOption === 'downAmount' || paymentOption === 'monthlyAmountDue' || paymentOption === 'monthlyAmount'
            )
          " 
          @click="handleDownloadQuote(paymentData.pfa_url)" type="button"
          class="btn btn-info me-2">
          View Finance Agreement
        </button>

        <div v-if="props.makePayment" class="mt-3">
          <h6 class="offset-lg-3 col-lg-6 subTitle">Payment Amount</h6>
          <div class="col-lg-6 offset-lg-3">
            <div v-if="paymentData.payment_details.current_amount_due_type === 'down_payment' || paymentData.payment_details.current_amount_due_type === 'down_payment_plus' || paymentData.payment_details.current_amount_due_type === 'endorsement_down_payment'" class="form-check d-flex align-items-center">
              <label class="form-check-label" for="downAmount">
                <input class="form-check-input" type="radio" value="downAmount" v-model="paymentOption"
                  id="downAmount" />
                Down Payment<span v-if="paymentData.payment_details.current_amount_due_type === 'down_payment_plus'"> + First installment</span>: ({{ formatCurrency(paymentData.payment_details.current_amount_due.amount) }})
              </label>
              <br />
            </div>
            <div v-if="paymentData.payment_details.current_amount_due_type === 'late_payment'" class="form-check d-flex align-items-center">
              <label class="form-check-label" for="lateAmount">
                <input class="form-check-input" type="radio" value="lateAmount" v-model="paymentOption"
                  id="lateAmount" />
                Late Payment: ({{ formatCurrency(paymentData.payment_details.current_amount_due.amount) }})
              </label>
              <br />
            </div>
            <div v-else-if="paymentData.payment_details.current_amount_due_type === 'monthly_payment'" class="form-check d-flex align-items-center">
              <label class="form-check-label" for="monthlyAmount">
                <input class="form-check-input" type="radio" value="monthlyAmountDue" v-model="paymentOption"
                  id="monthlyAmount" />
                Monthly Installment: ({{ formatCurrency(paymentData.payment_details.current_amount_due.amount) }})
              </label>
              <br />
            </div>
            <div v-else-if="paymentData.payment_details.current_amount_due_type === 'endorsement_down_payment'" class="form-check d-flex align-items-center">
              <label class="form-check-label" for="monthlyAmount">
                <input class="form-check-input" type="radio" value="monthlyAmount" v-model="paymentOption"
                  id="monthlyAmount" />
                Monthly Installment: ({{ formatCurrency(paymentData.payment_details.amount_due.amount) }})
              </label>
              <br />
            </div>
          </div>

          <div v-if="paymentData.custom_amount" class="col-lg-6 offset-lg-3">
            <div class="form-check d-flex align-items-center">
              <label class="form-check-label" for="customAmount">
                <input class="form-check-input" type="radio" value="customAmount" v-model="paymentOption"
                  id="customAmount" />
                Custom Amount
              </label>
              <input v-if="paymentOption === 'customAmount'" class="form-control ms-2" type="number"
                placeholder="Enter amount" style="width: auto;" v-model="customAmountEntered"
                @input="debounceHandleinput" id="customAmountInput" />
            </div>
          </div>

        </div>

        <!-- Payment Methods -->
        <div class="row mt-4">
          <h6 class="offset-lg-3 col-lg-6 subTitle">Payment Method</h6>
          <div class="offset-lg-3 col-sm-6 col-lg-3">
            <div class="card clickable" :class="{ activePayment: payMethod == 'CC' }" @click="payMethod = 'CC'">
              <div v-if="cardloader">
                <GenericLoader logoHeight="50vh" loadingText="Getting Data ..." />
              </div>
              <div class="card-body" v-else>
                <h5 class="card-title">Credit Card</h5>
                <hr />
                <ul class="list-unstyled">
                  <li>
                    Amount
                    <span class="float-end" v-if="customAmountEntered !== null">
                      {{ formatCurrency(paymentData.payment_details.current_amount_due.amount) }}
                    </span>
                    <span class="float-end" v-else>
                      {{
                        props.setupAutoPay ?
                          formatCurrency(paymentData.payment_details.amount_due.amount) :
                          formatCurrency(paymentData.payment_details.current_amount_due.amount)
                      }}
                    </span>
                  </li>
                  <li>
                    {{paymentData.provider === 'FIRSTLink' ? '3.5% Security & Delivery Fee' : 'Fee'}}
                    <span class="float-end" v-if="customAmountEntered !== null">
                      {{
                        formatCurrency(
                          paymentData.payment_details.current_amount_due.credit_card_fee
                        )
                      }}
                    </span>
                    <span class="float-end" v-else>
                      {{
                        props.setupAutoPay ?
                          formatCurrency(paymentData.payment_details.amount_due.credit_card_fee) :
                          formatCurrency(paymentData.payment_details.current_amount_due.credit_card_fee)
                      }}
                    </span>
                  </li>
                  <li>
                    Total
                    <span class="float-end" v-if="customAmountEntered !== null">
                      {{ formatCurrency(paymentData.payment_details.current_amount_due.amount + paymentData.payment_details.current_amount_due.credit_card_fee) }}
                    </span>
                    <span class="float-end" v-else>
                      {{
                        props.setupAutoPay ?
                          formatCurrency(paymentData.payment_details.amount_due.amount + paymentData.payment_details.amount_due.credit_card_fee) :
                          formatCurrency(paymentData.payment_details.current_amount_due.amount + paymentData.payment_details.current_amount_due.credit_card_fee)
                      }}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div v-if="(paymentData.agency.uid != 'agcy_2l1RE42AGSp1FgOdS9hOuG5b6eJ') || (paymentData.agency.uid === 'agcy_2l1RE42AGSp1FgOdS9hOuG5b6eJ' && (paymentData.payment_details.current_amount_due_type === 'monthly_payment' || paymentData.payment_details.current_amount_due_type === 'late_payment'))"  class="col-lg-3 col-sm-6">
            <div class="card clickable" :class="{ activePayment: payMethod == 'ACH' }" @click="payMethod = 'ACH'">
              <div v-if="cardloader">
                <GenericLoader logoHeight="50vh" loadingText="Getting Data ..." />
              </div>
              <div class="card-body" v-else>
                <h5 class="card-title">ACH</h5>
                <hr />
                <ul class="list-unstyled">
                  <li>
                    Amount
                    <span class="float-end" v-if="customAmountEntered !== null">
                      {{ formatCurrency(paymentData.payment_details.current_amount_due.amount) }}
                    </span>
                    <span class="float-end" v-else>
                      {{
                        props.setupAutoPay ?
                          formatCurrency(paymentData.payment_details.amount_due.amount) :
                          formatCurrency(paymentData.payment_details.current_amount_due.amount)
                      }}
                    </span>
                  </li>
                  <li>
                    <!-- changing the Fee to Processinig Fee to get the approval from the FirstLink -->
                    {{ paymentData.provider === "FIRSTLink" ? "Processing Fee" : "Fee" }}
                    <span class="float-end" v-if="customAmountEntered !== null">
                      {{
                        formatCurrency(
                          paymentData.payment_details.current_amount_due.ach_fee
                        )
                      }}
                    </span>
                    <span class="float-end" v-else>
                      {{
                        props.setupAutoPay ?
                          formatCurrency(paymentData.payment_details.amount_due.ach_fee) :
                          formatCurrency(paymentData.payment_details.current_amount_due.ach_fee)
                      }}
                    </span>
                  </li>
                  <li>
                    Total
                    <span class="float-end" v-if="customAmountEntered !== null">
                      {{
                        formatCurrency(paymentData.payment_details.current_amount_due.amount + paymentData.payment_details.current_amount_due.ach_fee)
                      }}
                    </span>
                    <span class="float-end" v-else>
                      {{
                        props.setupAutoPay ?
                          formatCurrency(paymentData.payment_details.amount_due.amount + paymentData.payment_details.amount_due.ach_fee) :
                          formatCurrency(paymentData.payment_details.current_amount_due.amount + paymentData.payment_details.current_amount_due.ach_fee)
                      }}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        
        <div class="mt-4" v-if="payMethod == 'CC'">
          <Form v-if="renderWidget && props.makePayment && !canShowPayment && props.source === 'insured'" @submit="handleSignatureSubmit">
            <div class="offset-lg-3 col-lg-6">
              <SignaturesForm class="col-lg-6 offset-lg-3" ref="signaturesFormRef" :source=props.source :provider="paymentData.provider"
                  v-if="paymentData.status === 'quoteAccepted' && !paymentData.pfa_signed" />
                <SignaturesForm class="col-lg-6 offset-lg-3" ref="signaturesFormRef" :source=props.source :provider="paymentData.provider"
                  v-if="(paymentData.application_uid != 'app_2oFtM95NCkadsS1U70XoPeHMOKm') && ((paymentData.status === 'activated' || paymentData.status === 'latePayment' || paymentData.status === 'intentToCancel') && ((paymentOption == 'totalAmount' && paymentData.downAmount.amount > 0) || paymentOption == 'downAmount' || paymentOption == 'monthlyDownAmount'))" />
                    <div v-if="paymentData.status === 'quoteAccepted' && !paymentData.pfa_signed" style="margin-top: 2%;">
                      <!-- Checking if the status of application is "quoteAccepted" and not pfa_signed as well as th provider is FIRSTLink -->
                      <template v-if="paymentData.provider === 'FIRSTLink'">
                        <div class="alert alert-info" style="font-size: 0.9rem;">
                          <div style="text-align: left;">
                            <p>By clicking <strong>“Sign and Submit Payment”</strong> and entering my <strong>Name</strong>  and  <strong>Position</strong>, I certify and agree that</p>

                            <ul style="text-align: left; margin-left: 1rem; line-height: 1.5; list-style: none;">

                              <li>
                                <strong>(1) My action constitutes:</strong>
                                <ul style="margin-left: 1rem; list-style: none;">
                                  <li>(a) my valid and binding signature on the Premium Finance Agreement (“PFA”), and</li>
                                  <li>(b) my consent to be legally bound by the PFA.</li>
                                </ul>
                              </li>

                              <li style="margin-top: 0.5rem;">
                                <strong>(2) My action certifies that I have read and understand:</strong>
                                <ul style="margin-left: 1rem; list-style: none;">
                                  <li>(a) the terms and conditions of the PFA for the financing of the policy(s) listed in the application, and</li>
                                  <li>(b) the rights of the premium finance lender thereunder. I agree to be bound by the terms and conditions of the PFA, a copy of which I have printed and/or saved for my records.</li>
                                </ul>
                              </li>
                            </ul>
                          </div>
                        </div>
                      </template>
                      <!-- if first two condition verifies but the provider is not FIRSTLink -->
                      <template v-else>
                        <div class="text-center mb-2">
                          <strong>By signing</strong> you are <strong>agreeing</strong> to the <strong>terms and conditions</strong>, <br>of the premium finance agreement.
                        </div>
                      </template>
                    </div>
              <button type="submit" class="btn btn-primary" id="sign_button">
                Sign Agreement
              </button>
            </div>
          </Form> 
          <Form v-else-if="(canShowPayment || props.source != 'insured') && renderWidget && props.makePayment" @submit="openPaymentWidget">
            <div class="row">
              <div class="col-lg-6 offset-lg-3">
                <div class="alert alert-info text-center" style="font-size: 0.9rem;">
                  <p class="mb-0">
                    The e-Payment Cut-off time is 3:00 PM CST. Any payment made after that time 
                    will be posted on the next business day.
                  </p>
                </div>
              </div>
            </div>
            <div class="offset-lg-3 col-lg-6">
              <button class="btn btn-primary" id="payment_button">
                Open Payment Widget
              </button>
            </div>
          </Form>
          <Form v-else-if="renderWidget && props.setupAutoPay" @submit="openAutopayWidget">
            <div class="row">
              <div class="col-lg-6 offset-lg-3">
                <div class="alert alert-info text-center" style="font-size: 0.9rem;">
                  <p class="mb-0">
                    The e-Payment Cut-off time is 3:00 PM CST. Any payment made after that time 
                    will be posted on the next business day.
                  </p>
                </div>
              </div>
            </div>
            <div class="offset-lg-3 col-lg-6">
              <button class="btn btn-primary" id="autopay_button">
                Open Autopay Widget
              </button>
            </div>
          </Form>
          <Form v-else @submit="onSubmit" :validation-schema="validationSchemaCard">
            <div class="row">
              <h6 class="offset-lg-3 col-lg-6 subTitle">Credit/ Debit Card</h6>
              <!-- Name on Card -->
              <div class="col-lg-6 offset-lg-3">
                <div class="form-floating mb-3">
                  <Field label="Name on Card" name="paymentData.card.name" class="form-control form-control-sm"
                    id="nameOnCard" placeholder />
                  <label for="nameOnCard">Name on Card</label>
                  <ErrorMessage class="text-danger" name="paymentData.card.name" />
                </div>
              </div>

              <!-- Credit Card Number -->
              <div class="col-lg-6 offset-lg-3">
                <div class="form-floating mb-3">
                  <Field label="Name on Card" name="paymentData.card.number" class="form-control" id="creditCardNumber"
                    placeholder />
                  <label for="creditCardNumber">Credit Card Number</label>
                  <ErrorMessage class="text-danger" name="paymentData.card.number" />
                </div>
              </div>

              <!-- Month -->
              <div class="col-lg-3 offset-lg-3">
                <div class="form-floating mb-3">
                  <Field label="Name on Card" name="paymentData.card.month" class="form-control" id="creditCardMonth"
                    maxlength="2" placeholder />
                  <label for="creditCardMonth">Month (MM)</label>
                  <ErrorMessage class="text-danger" name="paymentData.card.month" />
                </div>
              </div>

              <!-- Year -->
              <div class="col-lg-3">
                <div class="form-floating mb-3">
                  <Field label="Name on Card" name="paymentData.card.year" class="form-control" id="creditCardYear"
                    maxlength="4" placeholder />
                  <label for="creditCardYear">Year (YYYY)</label>
                  <ErrorMessage class="text-danger" name="paymentData.card.year" />
                </div>
              </div>

              <!-- CVC -->
              <div class="col-lg-3 offset-lg-3">
                <div class="form-floating mb-3">
                  <Field label="Name on Card" name="paymentData.card.cvc" class="form-control" id="creditCardCvc"
                    maxlength="4" placeholder />
                  <label for="creditCardCvc">CVC</label>
                  <ErrorMessage class="text-danger" name="paymentData.card.cvc" />
                </div>
              </div>

              <!-- Zip -->
              <div class="col-lg-3">
                <div class="form-floating mb-3">
                  <Field maxlength="5" label="Postal Code" name="paymentData.card.zip" class="form-control"
                    id="creditCardZip" placeholder />
                  <label for="creditCardZip">Postal Code</label>
                  <ErrorMessage class="text-danger" name="paymentData.card.zip" />
                </div>
              </div>

              <!-- Notes -->
              <div class="col-lg-6 offset-lg-3 mt-3">
                <h6 class="subTitle">Notes</h6>
                <div class="form-floating mb-3">
                  <Field as="textarea" name="paymentData.notes" id="notes" class="form-control" placeholder />
                  <label for="notes">Notes (optional)</label>
                </div>
              </div>

              <!-- Signature -->
              <SignaturesForm class="col-lg-6 offset-lg-3" ref="signaturesFormRef" :source=props.source :provider="paymentData.provider"
                v-if="props.paidBy == paymentData.insured.contact.email && paymentData.status === 'quoteAccepted' && !paymentData.pfa_signed" />

              <SignaturesForm class="col-lg-6 offset-lg-3" ref="signaturesFormRef" :source=props.source :provider="paymentData.provider"
                v-if="!props.paidBy == paymentData.insured.contact.email 
                && (paymentData.application_uid != 'app_2oFtM95NCkadsS1U70XoPeHMOKm') 
                && ((paymentData.status === 'activated' || paymentData.status === 'latePayment' || paymentData.status === 'intentToCancel') 
                && ((paymentOption == 'totalAmount' && paymentData.payment_details.current_amount_due_type === 'down_payment') || paymentOption == 'downAmount' || paymentOption == 'monthlyDownAmount'))" />

              <!-- Submit button -->
              <div class="form-floating col-lg-6 offset-lg-3 mt-4"
                v-if="props.paidBy == paymentData.insured.contact.email && paymentData.status === 'quoteAccepted' && !paymentData.pfa_signed">
                <p>
                  By clicking " Sign and Submit Payment ", I authorize
                  {{ paymentData.provider_name }} to debit my account.
                </p>
                <button type="submit" class="btn btn-primary">
                  Sign and Submit Payment
                </button>
              </div>
              <div class="form-floating col-lg-6 offset-lg-3 mt-4" v-else>
                <p>
                  By clicking " Submit Payment ", I authorize
                  {{ paymentData.provider_name }} to debit my account.
                </p>
                <button type="submit" class="btn btn-primary">
                  Submit Payment
                </button>
              </div>
            </div>
          </Form>
        </div>

        <!-- ACH Transaction -->
        <div class="mt-4" v-else>
          <Form @submit="onSubmit" :validation-schema="validationSchemaAch">
            <div class="row">
              <h6 class="offset-lg-3 col-lg-6 subTitle">ACH Transaction</h6>
              <!-- Bank Account Holder -->
              <div class="col-lg-6 offset-lg-3">
                <div class="form-floating mb-3">
                  <Field label="Bank Account Holder" name="paymentData.ach.accountHolder"
                    class="form-control form-control-sm" id="bankAccountHolder" placeholder />
                  <label for="bankAccountHolder">Bank Account Holder</label>
                  <ErrorMessage class="text-danger" name="paymentData.ach.accountHolder" />
                </div>
              </div>

              <!-- Bank Account Routing Number -->
              <div class="col-lg-6 offset-lg-3">
                <div class="form-floating mb-3">
                  <Field label="Bank Account Routing Number" name="paymentData.ach.routingNumber"
                    class="form-control form-control-sm" id="bankAccountRoutingNumber" placeholder />
                  <label for="bankAccountRoutingNumber">Routing Number</label>
                  <ErrorMessage class="text-danger" name="paymentData.ach.routingNumber" />
                </div>
              </div>

              <!-- Bank Account Number -->
              <div class="col-lg-6 offset-lg-3">
                <div class="form-floating mb-3">
                  <Field label="Bank Account Number" name="paymentData.ach.accountNumber"
                    class="form-control form-control-sm" id="bankAccountNumber" placeholder />
                  <label for="bankAccountNumber">Account Number</label>
                  <ErrorMessage class="text-danger" name="paymentData.ach.accountNumber" />
                </div>
              </div>

              <!-- Confirm Bank Account Number -->
              <div class="col-lg-6 offset-lg-3">
                <div class="form-floating mb-3">
                  <Field label="Confirm Bank Account Number" name="paymentData.ach.confirmAccountNumber"
                    class="form-control form-control-sm" id="confirmBankAccountNumber" placeholder />
                  <label for="confirmBankAccountNumber">Confirm Account Number</label>
                  <ErrorMessage class="text-danger" name="paymentData.ach.confirmAccountNumber" />
                </div>
              </div>

              <!-- Notes -->
              <div class="col-lg-6 offset-lg-3 mt-3">
                <h6 class="subTitle">Notes</h6>
                <div class="form-floating mb-3">
                  <Field as="textarea" name="paymentData.notes" id="notes" class="form-control" placeholder />
                  <label for="notes">Notes (optional)</label>
                </div>
              </div>

              <!-- Signature -->
              <SignaturesForm class="col-lg-6 offset-lg-3" ref="signaturesFormRef" :source=props.source :provider="paymentData.provider"
                v-if="props.paidBy === paymentData.insured.contact.email && paymentData.status === 'quoteAccepted' && !paymentData.pfa_signed" />

              <SignaturesForm class="col-lg-6 offset-lg-3" ref="signaturesFormRef" :source=props.source :provider="paymentData.provider"
                v-if="!props.paidBy === paymentData.insured.contact.email && (paymentData.application_uid != 'app_2oFtM95NCkadsS1U70XoPeHMOKm') && ((paymentData.status === 'activated' || paymentData.status === 'latePayment' || paymentData.status === 'intentToCancel') && ((paymentOption == 'totalAmount' || paymentData.payment_details.current_amount_due_type === 'down_payment')) || paymentOption == 'downAmount' || paymentOption == 'monthlyDownAmount')" />

              <!-- Submit button -->
               <!-- Checking if the status of application is "quoteAccepted" and not pfa_signed show this messafe (will show onyly at first when the inured sign)-->
              <div class="form-floating col-lg-6 offset-lg-3 mt-4"
                v-if="props.paidBy == paymentData.insured.contact.email && paymentData.status === 'quoteAccepted' && !paymentData.pfa_signed">
                <p>
                  <div v-if="paymentData.provider === 'FIRSTLink'  && props.source === 'insured'" class="text-center mb-2">
                    <div class="alert alert-info" style="font-size: 0.9rem;">
                      <div style="text-align: left;">
                        <p>By clicking <strong>“Sign and Submit Payment”</strong> and entering my <strong>Name</strong>  and  <strong>Position</strong>, I certify and agree that</p>

                        <ul style="text-align: left; margin-left: 1rem; line-height: 1.5; list-style: none;">

                          <li>
                            <strong>(1) My action constitutes:</strong>
                            <ul style="margin-left: 1rem; list-style: none;">
                              <li>(a) my valid and binding signature on the Premium Finance Agreement (“PFA”), and</li>
                              <li>(b) my consent to be legally bound by the PFA.</li>
                            </ul>
                          </li>

                          <li style="margin-top: 0.5rem;">
                            <strong>(2) My action certifies that I have read and understand:</strong>
                            <ul style="margin-left: 1rem; list-style: none;">
                              <li>(a) the terms and conditions of the PFA for the financing of the policy(s) listed in the application, and</li>
                              <li>(b) the rights of the premium finance lender thereunder. I agree to be bound by the terms and conditions of the PFA, a copy of which I have printed and/or saved for my records.</li>
                            </ul>
                          </li>
                        </ul>
                      </div>
                      <p>
                        By clicking <strong>“Sign and Submit Payment”</strong>, I authorize FIRST Insurance Funding
                        (“FIRST”) to initiate a one-time ACH debit from the above bank account for
                        the Total Payment Amount. I agree to be bound by the NACHA operating
                        rules for this transaction and certify that the above bank account is
                        enabled for ACH transactions. If the ACH Debit is rejected for
                        Non-Sufficient Funds (NSF), I understand that FIRST may at its discretion
                        attempt to process the debit again within 30 days.
                      </p>
                      <p>
                        Some banks require authorization to debit your bank account.
                        If your bank requires that, our FIRST Insurance Funding Payee ID is
                        <strong>2363437365</strong>.
                      </p>
                      <p>
                        For any questions regarding this transaction, please contact
                        Customer Service at <strong>(800) 837-3707</strong> or email
                        <strong>csr@firstinsurancefunding.com</strong>.
                      </p>
                      <p>
                        The e-Payment Cut-off time is 3:00 PM CST. Any payment made after that time will be posted on the next business day.
                      </p>
                    </div>
                  </div>
                  <div v-else>
                    By clicking " Sign and Submit Payment ", I authorize
                    {{ paymentData.provider_name }} to debit my account.
                  </div>
                </p>
                <button type="submit" class="btn btn-primary">
                  Sign and Submit Payment
                </button>
              </div>
              <!-- In case the above condition fails it means that the application is in active state so show the different message -->
              <div class="form-floating col-lg-6 offset-lg-3 mt-4" v-else>
                <p>
                  <div v-if="paymentData.provider === 'FIRSTLink' && props.source === 'insured'" class="text-center mb-2">
                    <div class="alert alert-info" style="font-size: 0.9rem;">
                      <p>
                        By clicking <strong>“Submit”</strong>, I authorize FIRST Insurance Funding
                        (“FIRST”) to initiate a one-time ACH debit from the above bank account for
                        the Total Payment Amount. I agree to be bound by the NACHA operating
                        rules for this transaction and certify that the above bank account is
                        enabled for ACH transactions. If the ACH Debit is rejected for
                        Non-Sufficient Funds (NSF), I understand that FIRST may at its discretion
                        attempt to process the debit again within 30 days.
                      </p>
                      <p>
                        Some banks require authorization to debit your bank account.
                        If your bank requires that, our FIRST Insurance Funding Payee ID is
                        <strong>2363437365</strong>.
                      </p>
                      <p>
                        For any questions regarding this transaction, please contact
                        Customer Service at <strong>(800) 837-3707</strong> or email
                        <strong>csr@firstinsurancefunding.com</strong>.
                      </p>
                      <p>
                        The e-Payment Cut-off time is 3:00 PM CST. Any payment made after that time will be posted on the next business day.
                      </p>
                    </div>
                  </div>
                  <div v-else>
                    By clicking " Sign and Submit Payment ", I authorize
                    {{ paymentData.provider_name }} to debit my account.
                  </div>
                </p>
                <button type="submit" class="btn btn-primary">
                  Submit Payment
                </button>
              </div>
            </div>
          </Form>
        </div>
      </div>
      <div v-if="showFirstLinkModal" class="text-center mb-2">
        <div class="modal-box">
          <p v-html="firstLinkMessage"></p>
          <button @click="confirmFirstLink" class="btn btn-primary">OK</button>
        </div>
      </div>

    </div>
  </div>
  <!-- place the actual embed-id -->
  <div v-if="renderWidget && (canShowPayment || props.source != 'insured')">
    <acord-tokenization v-if="props.setupAutoPay" embed-id="68c1e798de1e442769335bc9" :policy-id="paymentData?.payment_details?.account_number ? `900-${paymentData.payment_details.account_number}` : null" render-target="autopay_button" callback="handleAutopayCC"></acord-tokenization>
    <acord-payment embed-id="68c1e1f5de1e442769335b32" render-target="payment_button"></acord-payment>
  </div>
</template>

<style scoped>
.activePayment {
  border-color: #006269;
}
</style>
