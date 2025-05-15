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
import { ref, onBeforeMount, computed, watch, watchEffect } from "vue";
import { useRoute } from "vue-router";
import { Form, Field, ErrorMessage } from "vee-validate";
import cardValidator from "card-validator";
import * as yup from "yup";
import { defineProps } from 'vue';
import GenericLoader from "@/components/Loaders/GenericLoader.vue";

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
const paymentError = ref(false);
const paymentErrorMessage = ref("");
const showPaymentError = ref(false)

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
  return () => clearTimeout(debounceTimer)
})

watch([paymentOption, paymentData], ([newPaymentOption, newPaymentData]) => {
  if (newPaymentData.provider === "FIRSTLink") {
    props.setupAutoPay = false
  }
  
  // Set paymentType based on applicaton status
  status.value = newPaymentData.status;
  
  if (paymentOption.value === '') {
    if (newPaymentData.monthlyDownAmount.amount > 0) {
      paymentOption.value = 'monthlyDownAmount';
    } else if (newPaymentData.downAmount.amount > 0) {
      paymentOption.value = 'downAmount';
    } else if (newPaymentData.lateAmount.amount > 0) {
      paymentOption.value = 'lateAmount';
    } else if (newPaymentData.monthlyAmount.amount > 0) {
      paymentOption.value = 'monthlyAmount';
    }
  }
  
  if ((status.value === 'activated' || status.value === 'latePayment' || status.value === 'intentToCancel') && newPaymentData.downAmount.amount == 0) {
    paymentType.value = 'recurring_scheduled';
  } else {
    paymentType.value = 'down_payment';
  }
  if (props.makePayment && paymentType.value !== 'down_payment') {
    paymentType.value = 'monthly_payment';
  }
  if (status.value === 'pendingApproval' && newPaymentData.payment_details.number_of_monthly_payments_due > 0) {
    paymentType.value = 'monthly_payment';
  }
  if (newPaymentOption != 'customAmount') {
    customAmountEntered.value = null;
  }
  if (props.setupAutoPay) {
    paymentType.value = 'recurring_scheduled';
    ccAutopay.value.amount = newPaymentData.monthlyAmount.amount;
    ccAutopay.value.fee = newPaymentData.monthlyAmount.ccFee;
    ccAutopay.value.total = newPaymentData.monthlyAmount.amount + newPaymentData.monthlyAmount.ccFee;
    achAutopay.value.amount = newPaymentData.monthlyAmount.amount;
    achAutopay.value.fee = newPaymentData.monthlyAmount.achFee;
    achAutopay.value.total = newPaymentData.monthlyAmount.amount + newPaymentData.monthlyAmount.achFee;
  }

  if (props.makePayment) {
    switch (paymentOption.value) {
      case 'downAmount':
        paymentType.value = 'down_payment';
        break;
      case 'monthlyDownAmount':
        paymentType.value = 'monthly_down_payment';
        break;
      case 'lateAmount':
        paymentType.value = 'late_payment';
        break;
      case 'monthlyAmount':
        paymentType.value = 'monthly_payment';
        break;
      case 'totalAmount':
        paymentType.value = 'total_payment';
        break;
      case 'customAmount':
        paymentType.value = 'custom_payment';
        break;
      default:
        paymentType.value = 'custom_payment';
        break;
    }

    if (paymentOptionMap[newPaymentOption] && newPaymentData[paymentOptionMap[newPaymentOption]]) {
      const selectedData = newPaymentData[paymentOptionMap[newPaymentOption]];
      updatePayments(selectedData);
    }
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

// Method to open FIRST widget
const openPaymentWidget = async () => {

  if (!(await validateSubmission())) {
    return    
  }
  
  console.log("Opening Payment Widget...");
  console.log("Payment Data:", paymentData.value);
  
  let policyId = "";
  for (const quote of paymentData.value.payment_details.quotes_info) {
    //if (paymentOption.value === 'downAmount') {
    //  if (quote.downPaymentOpen > 0) {
        policyId = quote.quoteNumber;
        break;
    //  }
    //}
  }
  
  //const policyId = paymentData.value.payment_details.quotes_info.quoteNumber;
  
  let amount = 0;
  let pif = 0;
  let dp = "";
  let pmt = "";

  if (paymentOption.value === 'monthlyDownAmount') {
    amount = (customAmountEntered.value || paymentData.value?.monthlyDownAmount?.amount || 0).toFixed(2);
    dp = (paymentData.value?.downAmount?.amount || 0).toFixed(2);
    pmt = (paymentData.value?.monthlyAmount?.amount || 0).toFixed(2);
  } else if (paymentOption.value === 'downAmount') {
    amount = (customAmountEntered.value || paymentData.value?.downAmount?.amount || 0).toFixed(2);
    dp = (paymentData.value?.downAmount?.amount || 0).toFixed(2);
  }
  
  const options = {
    amount: `${amount}`,
    policyId: `${policyId}`,
    clientInformation: {
      email: "",
    },
    custom: {
      programcode: "G03306", // Add program code from FIRST
      pif: `${pif}`,
      dp: `${dp}`,
      pmt: `${pmt}`
    },
  };

  console.log(JSON.stringify(options));

  console.log("Opening Payment Widget with options:", options);

  // Check if widget is ready
  if (window.acordEmbed) {
    window.acordEmbed.open(options, handleWidgetCallback);
  } else {
    console.error("AcordPay widget is not initialized.");
    toastStore.showToastNotification(
      "Widget Error",
      "Payment widget is not available. Please try again later."
    );
  }
};

const openAutopayWidget = async () => {
  console.log("Opening Autopay Widget...");
  console.log("Payment Data:", paymentData.value);

  let policyId = "";
  for (const quote of paymentData.value.payment_details.quotes_info) {
    //if (paymentOption.value === 'downAmount') {
    //  if (quote.downPaymentOpen > 0) {
        policyId = quote.accountNumber;
        break;
    //  }
    //}
  }

  //const policyId = paymentData.value.payment_details.quotes_info.quoteNumber;
  const amount = (customAmountEntered.value || paymentData.value?.totalAmount?.amount || 0).toFixed(2);

  const options = {
    amount: amount,
    policyId: policyId,
    clientInformation: {
      email: "",
    },
    custom: {
      programcode: "G03306", // Add program code from FIRST
      pif: customAmountEntered.value || 0,
      dp: paymentData.value?.downAmount?.amount || 0,
      pmt: paymentData.value?.monthlyAmount?.amount || 0,
      balancedue: amount,
    },
  };

  console.log("Opening Autopay Widget with options:", options);

  // Check if widget is ready
  if (window.acordEmbed) {
    window.acordEmbed.open(options, handleWidgetCallback);
  } else {
    console.error("AcordPay widget is not initialized.");
    toastStore.showToastNotification(
      "Widget Error",
      "Autopay widget is not available. Please try again later."
    );
  }
}

// Callback function to handle widget result
const handleWidgetCallback = async (result) => {
  if (result.status === "SUCCESS") {
    console.log("Payment Successful!", result);
    const paymentData = {
      applicationUid: route.params.uid,
      paymentType: paymentType.value,
      paymentMethod: payMethod.value,
      autopay: props.setupAutoPay
    };
    if (customAmountEntered.value !== null) {
      paymentData.customAmount = customAmountEntered.value;
    }
    if (props.setupAutoPay) {
      paymentData["firstCcRecurring"] = true
    } else {
      paymentData["firstCc"] = true
      paymentData["transactionId"] = result.transactionId;
    }
    await submitPaymentData(paymentData);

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

const submitPaymentData = async (paymentData, signatureFile) => {
    const paymentResponse = await insuredStore.submitPayment(paymentData);
    paymentProccessed.value = paymentResponse.success;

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
          customPaymentData.value.quote_uid_to_sign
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
  // Get Signature File
  if (signaturesFormRef.value) {
    signatureFile = await signaturesFormRef.value.getSignatureFile();
  }

  const paymentData = {
    applicationUid: route.params.uid,
    paymentType: paymentType.value,
    paymentMethod: payMethod.value,
    notes: formData.paymentData.notes,
    autopay: props.setupAutoPay,
    paidBy: props.paidBy,
  };

  // Check if there is custom amount
  if (customAmountEntered.value !== null) {
    paymentData.customAmount = customAmountEntered.value;
  }

  // Check what payment option is selected
  if (paymentOption.value === 'downAmount') {
    paymentData.customAmount = paymentData.downAmount;
  } else if (paymentOption.value === 'monthlyDownAmount') {
    paymentData.customAmount = paymentData.downAmount;
  } else if (paymentOption.value === 'lateAmount') {
    paymentData.customAmount = paymentData.downAmount;
  } else if (paymentOption.value === 'monthlyAmount') {
    paymentData.customAmount = paymentData.downAmount;
  } else if (paymentOption.value === 'customAmount') {
    paymentData.customAmount = customAmountEntered.value;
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
  await submitPaymentData(paymentData, signatureFile)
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
      <div class="card-body py-4"  style="text-align:center;" v-else>
        <!-- Selection between Credit Card Payment and ACH -->
        <div class="row" v-if="!props.makePayment && !props.setupAutoPay">
          <div class="offset-lg-3 col-sm-6 col-lg-3">
            <img class="py-5 px-4" :src="getImageUrl(paymentData.provider)" alt="Provider Image"
              style="max-width: 100%" />
            <button v-if="paymentData.status === 'quoteAccepted'"
              @click="handleDownloadQuote(paymentData.financing_details.pfa)" type="button" class="btn btn-primary">
              View Quote
            </button>
          </div>
          <div class="col-sm-6 col-lg-3">
            <h5 class="subTitle">Finance Details</h5>
            <ul class="list-unstyled">
              <li>
                <b>Insured :</b>
                {{ paymentData.insured.name }}
              </li>
              <li>
                <b>Amount financed :</b>
                {{
                  formatCurrency(paymentData.financing_details.amount_financed)
                }}
              </li>
              <li>
                <b>Down Payment :</b>
                {{ formatCurrency(paymentData.financing_details.down_payment) }}
              </li>
              <li>
                <b>Number of Payments :</b>
                {{ paymentData.financing_details.number_of_payments }}
              </li>
              <li>
                <b>Monthly Payment :</b>
                {{
                  formatCurrency(paymentData.financing_details.monthly_payment)
                }}
              </li>
            </ul>
          </div>
        </div>

        <!-- Payment Type -->
        <div v-if="!props.makePayment && !props.setupAutoPay">
          <div class="row mt-4"
            v-if="paymentData.status === 'activated' || paymentData.status === 'latePayment' || paymentData.status === 'intentToCancel'">
            <h6 class="offset-lg-3 col-lg-6 subTitle">Payment Type</h6>
            <div class="offset-lg-3 col-sm-6 col-lg-3">
              <div class="card clickable" :class="{ activePayment: paymentType == 'recurring_scheduled' }"
                @click="setPaymentType('recurring_scheduled')">
                <div class="card-body">
                  <h5 class="card-title">Recurring Payment</h5>
                  <hr />
                  <p>Your chosen Payment Method will be charged each month for the amount of your Monthly Payment plus
                    fees</p>
                  <br />

                </div>
              </div>
            </div>
            <div class="col-lg-3 col-sm-6">
              <div class="card clickable" :class="{ activePayment: paymentType == 'monthly_payment' }"
                @click="setPaymentType('monthly_payment')">
                <div class="card-body">
                  <h5 class="card-title">One Time Payment</h5>
                  <hr />
                  <p>
                    You will make one payment towards your Monthly Payment amount.
                    You will be required to do this each month untill all payments are completed</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <button 
          v-if="
            paymentData.downAmount.amount > 0 &&
            !paymentData.pfa_signed && (
              paymentOption === 'totalAmount' || paymentOption === 'downAmount' || paymentOption === 'monthlyDownAmount'
            )
          " 
          @click="handleDownloadQuote(paymentData.pfa_url)" type="button"
          class="btn btn-info me-2">
          View Finance Agreement for Signature
        </button>

        <div v-if="props.makePayment">
          <div v-if="paymentData.monthlyDownAmount.amount > 0 && paymentData.status === 'quoteAccepted'" class="row mt-4">
            <h6 class="offset-lg-3 col-lg-6 subTitle">Payment Amount</h6>
            <div class="col-lg-6 offset-lg-3">
              <div v-if="paymentData.monthlyDownAmount.amount > 0" class="form-check d-flex align-items-center">
                <label class="form-check-label" for="monthlyDownAmount">
                  <input class="form-check-input" type="radio" value="monthlyDownAmount" v-model="paymentOption"
                    id="monthlyDownAmount" />
                  Down Payment + First installment: ({{ formatCurrency(paymentData.monthlyDownAmount.amount) }})
                </label>
                <br />
              </div>
              
              <div v-if="paymentData.custom_amount" class="form-check d-flex align-items-center">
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
          <div v-else-if="paymentData.downAmount.amount > 0 && paymentData.status === 'quoteAccepted'" class="row mt-4">
            <h6 class="offset-lg-3 col-lg-6 subTitle">Payment Amount</h6>
            <div class="col-lg-6 offset-lg-3">
              <!-- <div v-if="paymentData.totalAmount.amount > 0" class="form-check d-flex align-items-center">
                <label v-if="customPaymentData">
                  <input class="form-check-input mb-2 me-1" type="radio" value="totalAmount" v-model="paymentOption"
                    id="totalAmount" />
                  Total Amount Due: ({{ formatCurrency(customPaymentData.totalAmount.amount) }})
                </label>
                <label v-else>
                  <input class="form-check-input mb-2 me-1" type="radio" value="totalAmount" v-model="paymentOption"
                    id="totalAmount" />
                  Total Amount Due: ({{ formatCurrency(paymentData.totalAmount.amount) }})
                </label>
                <br />
              </div> -->
              <div v-if="paymentData.downAmount.amount > 0" class="form-check d-flex align-items-center">
                <label class="form-check-label" for="downAmount">
                  <input class="form-check-input" type="radio" value="downAmount" v-model="paymentOption"
                    id="downAmount" />
                  Down Payment: ({{ formatCurrency(paymentData.downAmount.amount) }})
                </label>
                <br />
              </div>
              
              <div v-if="paymentData.custom_amount" class="form-check d-flex align-items-center">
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
          <div v-else class="row mt-4">
            <h6 class="offset-lg-3 col-lg-6 subTitle">Payment Amount</h6>
            <div class="col-lg-6 offset-lg-3">
              <div v-if="paymentData.downAmount.amount > 0" class="form-check d-flex align-items-center">
                <label class="form-check-label" for="downAmount">
                  <input class="form-check-input" type="radio" value="downAmount" v-model="paymentOption"
                    id="downAmount" />
                  Down Payment: ({{ formatCurrency(paymentData.downAmount.amount) }})
                </label>
                <br />
              </div>
              <div v-if="paymentData.monthlyDownAmount.amount > 0" class="form-check d-flex align-items-center">
                <label class="form-check-label" for="monthlyDownAmount">
                  <input class="form-check-input" type="radio" value="monthlyDownAmount" v-model="paymentOption"
                    id="monthlyDownAmount" />
                  Monthly Installment + Down Payment: ({{ formatCurrency(paymentData.monthlyDownAmount.amount) }})
                </label>
                <br />
              </div>
              <div v-if="paymentData.lateAmount.amount > 0" class="form-check d-flex align-items-center">
                <label class="form-check-label" for="lateAmount">
                  <input class="form-check-input" type="radio" value="lateAmount" v-model="paymentOption"
                    id="lateAmount" />
                  Late Payment: ({{ formatCurrency(paymentData.lateAmount.amount) }})
                </label>
                <br />
              </div>
              <div v-if="paymentData.monthlyAmount.amount > 0" class="form-check d-flex align-items-center">
                <label class="form-check-label" for="monthlyAmount">
                  <input class="form-check-input" type="radio" value="monthlyAmount" v-model="paymentOption"
                    id="monthlyAmount" />
                  Monthly Installment: ({{ formatCurrency(paymentData.monthlyAmount.amount) }})
                </label>
                <br />
              </div>

              <div v-if="paymentData.custom_amount" class="form-check d-flex align-items-center">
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
                      {{ formatCurrency(paymentData.payment_details.amount) }}
                    </span>
                    <span class="float-end" v-else>
                      {{
                        props.setupAutoPay ?
                          formatCurrency(ccAutopay.amount) :
                          formatCurrency(ccPayment.amount)
                      }}
                    </span>
                  </li>
                  <li>
                    {{paymentData.provider === 'FIRSTLink' ? '3% Security & Delivery Fee' : 'Fee'}}
                    <span class="float-end" v-if="customAmountEntered !== null">
                      {{
                        formatCurrency(
                          paymentData.payment_details.fees.creditCardPayerFee
                        )
                      }}
                    </span>
                    <span class="float-end" v-else>
                      {{
                        props.setupAutoPay ?
                          formatCurrency(ccAutopay.fee) :
                          formatCurrency(ccPayment.fee)
                      }}
                    </span>
                  </li>
                  <li>
                    Total
                    <span class="float-end" v-if="customAmountEntered !== null">
                      {{ formatCurrency(paymentData.payment_details.total.cc) }}
                    </span>
                    <span class="float-end" v-else>
                      {{
                        props.setupAutoPay ?
                          formatCurrency(ccAutopay.total) :
                          formatCurrency(ccPayment.total)
                      }}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div v-if="paymentData.agency.uid != 'agcy_2l1RE42AGSp1FgOdS9hOuG5b6eJ' || (paymentData.monthlyDownAmount.amount == 0 && paymentData.downAmount.amount == 0)"  class="col-lg-3 col-sm-6">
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
                      {{ formatCurrency(paymentData.payment_details.amount) }}
                    </span>
                    <span class="float-end" v-else>
                      {{
                        props.setupAutoPay ?
                          formatCurrency(achAutopay.amount) :
                          formatCurrency(achPayment.amount)
                      }}
                    </span>
                  </li>
                  <li>
                    Fee
                    <span class="float-end" v-if="customAmountEntered !== null">
                      {{
                        formatCurrency(
                          paymentData.payment_details.fees.achPayerFee
                        )
                      }}
                    </span>
                    <span class="float-end" v-else>
                      {{
                        props.setupAutoPay ?
                          formatCurrency(achAutopay.fee) :
                          formatCurrency(achPayment.fee)
                      }}
                    </span>
                  </li>
                  <li>
                    Total
                    <span class="float-end" v-if="customAmountEntered !== null">
                      {{
                        formatCurrency(paymentData.payment_details.total.ach)
                      }}
                    </span>
                    <span class="float-end" v-else>
                      {{
                        props.setupAutoPay ?
                          formatCurrency(achAutopay.total) :
                          formatCurrency(achPayment.total)
                      }}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        
        <div class="mt-4" v-if="payMethod == 'CC'">
          <Form v-if="renderWidget && props.makePayment" @submit="openPaymentWidget">
            <div class="offset-lg-3 col-lg-6">
              <!-- Signature -->
              <SignaturesForm class="col-lg-6 offset-lg-3" ref="signaturesFormRef"
                v-if="paymentData.status === 'quoteAccepted' && !paymentData.pfa_signed" />
              <SignaturesForm class="col-lg-6 offset-lg-3" ref="signaturesFormRef"
                v-if="(paymentData.application_uid != 'app_2oFtM95NCkadsS1U70XoPeHMOKm') && ((paymentData.status === 'activated' || paymentData.status === 'latePayment' || paymentData.status === 'intentToCancel') && ((paymentOption == 'totalAmount' && paymentData.downAmount.amount > 0) || paymentOption == 'downAmount' || paymentOption == 'monthlyDownAmount'))" />
              
              <div v-if="paymentData.status === 'quoteAccepted' && !paymentData.pfa_signed" class="text-center mb-2">
                <strong>By signing</strong> you are <strong>agreeing</strong> to the <strong>terms and conditions</strong>, <br>of the premium finance agreement.
              </div>
              
              <button v-if="paymentData.status === 'quoteAccepted' && !paymentData.pfa_signed" class="btn btn-primary" id="payment_button">
                Sign and Open Payment Widget
              </button>
              <button v-else class="btn btn-primary" id="payment_button">
                Open Payment Widget
              </button>
            </div>
          </Form>
          <Form v-else-if="renderWidget && props.setupAutoPay" @submit="openAutopayWidget">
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
              <SignaturesForm class="col-lg-6 offset-lg-3" ref="signaturesFormRef"
                v-if="props.paidBy == paymentData.insured.contact.email && paymentData.status === 'quoteAccepted' && !paymentData.pfa_signed" />

              <SignaturesForm class="col-lg-6 offset-lg-3" ref="signaturesFormRef"
                v-if="props.paidBy == paymentData.insured.contact.email && (paymentData.application_uid != 'app_2oFtM95NCkadsS1U70XoPeHMOKm') && ((paymentData.status === 'activated' || paymentData.status === 'latePayment' || paymentData.status === 'intentToCancel') && ((paymentOption == 'totalAmount' && paymentData.downAmount.amount > 0) || paymentOption == 'downAmount' || paymentOption == 'monthlyDownAmount'))" />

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
              <SignaturesForm class="col-lg-6 offset-lg-3" ref="signaturesFormRef"
                v-if="props.paidBy === paymentData.insured.contact.email && paymentData.status === 'quoteAccepted' && !paymentData.pfa_signed" />

              <SignaturesForm class="col-lg-6 offset-lg-3" ref="signaturesFormRef"
                v-if="!props.paidBy === paymentData.insured.contact.email && (paymentData.application_uid != 'app_2oFtM95NCkadsS1U70XoPeHMOKm') && ((paymentData.status === 'activated' || paymentData.status === 'latePayment' || paymentData.status === 'intentToCancel') && ((paymentOption == 'totalAmount' && paymentData.downAmount.amount > 0) || paymentOption == 'downAmount' || paymentOption == 'monthlyDownAmount'))" />

              <!-- Submit button -->
              <div class="form-floating col-lg-6 offset-lg-3 mt-4"
                v-if="props.paidBy == paymentData.insured.contact.email && paymentData.status === 'quoteAccepted' && !paymentData.pfa_signed">
                <p>
                  <div v-if="paymentData.provider === 'FIRSTLink'" class="text-center mb-2">
                    By clicking <strong>"Sign and Submit Payment"</strong> you are <strong>agreeing</strong> to the <strong>terms and conditions</strong>, <br>of the Premium Finance Agreement, and authorizing
                    {{ paymentData.provider_name }} to debit your account.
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
      </div>
    </div>
  </div>
  <!-- place the actual embed-id -->
  <div v-if="renderWidget">
    <accord-tokenization v-if="props.setupAutoPay" embed-id="6798fecfe8f142ac18eca223" render-target="autopay_button"></accord-tokenization>
    <acord-payment v-else embed-id="6798fecfe8f142ac18eca223" render-target="payment_button"></acord-payment>
  </div>
</template>

<style scoped>
.activePayment {
  border-color: #006269;
}
</style>
