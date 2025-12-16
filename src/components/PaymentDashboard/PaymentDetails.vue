<script setup>
import { usePaymentRequestStore } from "@/stores/paymentRequestStore";
import MainLoading from "@/components/Loaders/MainLoading.vue";
import PaymentLoader from "@/components/Loaders/PaymentLoader.vue";
import PaymentSucceed from "@/components/InsuredDashboard/PaymentSucceed.vue";
import PaymentIssue from "@/components/InsuredDashboard/PaymentIssue.vue";
import { useToastStore } from "@/stores/toastStore";
import { formatCurrency } from "@/utils/format";
import { ref, onBeforeMount, computed, watch, watchEffect } from "vue";
import { useRoute } from "vue-router";
import { Form, Field, ErrorMessage } from "vee-validate";
import cardValidator from "card-validator";
import * as yup from "yup";
import { defineProps } from 'vue';
import GenericLoader from "@/components/Loaders/GenericLoader.vue";

// Loading Stores
const paymentRequestStore = usePaymentRequestStore();
const toastStore = useToastStore();
const props = defineProps({
  makePayment: {
    type: Boolean,
    default: false
  },
  usePaymentLoader: {
    type: Boolean,
    default: false
  }
});

// load route data
const route = useRoute();

// Get Payment Request data
const paymentRequestData = computed(() => paymentRequestStore.getPaymentRequestDetailsData);

// Payemnt Proccessed Status
const paymentProccessed = ref();

// Processing Payment loader
const proccessingPayment = ref(false);
const showPaymentLoader = ref(false);

const status = ref("created");

// Payment Method (Card or ACH)
const payMethod = ref("CC");

const cardloader = ref(false);

const debouncedInput = ref('')
let debounceTimer = null;
const debounceHandleinput = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    debouncedInput.value = customAmountEntered.value
    if (debouncedInput.value) {
      cardloader.value = true;
      paymentRequestStore.getPaymentRequest(route.params.uid, debouncedInput.value);
      setTimeout(() => {
        cardloader.value = false;
      },15000)
    }
  }, 3000)
}

watchEffect(() => {
  return () => clearTimeout(debounceTimer)
})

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

// Gets form data on submit and post
const onSubmit = async (formData) => {
  if (!props.makePayment) {
    payMethod.value = "ACH";
  }
  
  const paymentData = {
    paymentUid: route.params.uid,
    paymentMethod: payMethod.value,
    notes: formData.paymentData.notes,
  };

  // Check if payment method is Credit Card
  if (payMethod.value == "CC" && props.makePayment) {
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
  // Set processing to true
  proccessingPayment.value = true;
  showPaymentLoader.value = true;

  // Save insured information
  paymentProccessed.value = await paymentRequestStore.submitPayment(paymentData);

  if (paymentProccessed.value) {
    window.location.reload();
  }
  if (!paymentProccessed.value || !props.usePaymentLoader) {
    showPaymentLoader.value = false;
  }

  // Set processing to false
  proccessingPayment.value = false;
};
</script>

<template>
  <div>
    <div class="card mt-4 mb-5 boxShadow cardPavo">
      <h5 class="card-header">
        <div class="float-start" v-if="props.makePayment">Make Payment</div>
        <div class="float-start" v-else>Account Details</div>
      </h5>

      <!-- Show Loader while getting data -->
      <PaymentLoader v-if="proccessingPayment || showPaymentLoader" />

      <!-- Payment Succeed  -->
      <PaymentSucceed v-else-if="paymentProccessed && !props.makePayment" />

      <!-- Payment Issue  -->
      <PaymentIssue v-else-if="paymentProccessed == false || paymentRequestData == false" />

      <!-- MAKE PAYMENT -->
      <div class="card-body py-4" v-else-if="props.makePayment">
        <!-- Payment Methods -->
        <div class="row mt-4">
          <h6 class="offset-lg-3 col-lg-6 subTitle">Payment Method</h6>
          <div class="offset-lg-3 col-sm-6 col-lg-3">
            <div class="card clickable" :class="{ activePayment: payMethod == 'CC' }" @click="payMethod = 'CC'">
              <div class="card-body">
                <h5 class="card-title">Credit Card</h5>
                <hr />
                <ul class="list-unstyled">
                  <li>
                    Amount
                    <span class="float-end">
                      {{ 
                        formatCurrency(paymentRequestData.accountDetails.paymentAmount) 
                      }}
                    </span>
                  </li>
                  <li>
                    Fee
                    <span class="float-end">
                      {{ 
                        formatCurrency(paymentRequestData.accountDetails.paymentAmount*0.03) 
                      }}
                    </span>
                  </li>
                  <li>
                    Total
                    <span class="float-end">
                      {{ 
                        formatCurrency((paymentRequestData.accountDetails.paymentAmount + paymentRequestData.accountDetails.paymentAmount*0.03)) 
                      }}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div class="col-lg-3 col-sm-6">
            <div class="card clickable" :class="{ activePayment: payMethod == 'ACH' }" @click="payMethod = 'ACH'">
              <div class="card-body">
                <h5 class="card-title">ACH</h5>
                <hr />
                <ul class="list-unstyled">
                  <li>
                    Amount
                    <span class="float-end">
                      {{ 
                        formatCurrency(paymentRequestData.accountDetails.paymentAmount) 
                      }}
                    </span>
                  </li>
                  <!-- As we are not shownig the Make Payment option to the agent, dont need to change the Fee to Processing Fee (Reference: PAPI-PAPI-924). May need to change latter-->
                  <li>
                    Fee
                    <span class="float-end">
                      {{ 
                        formatCurrency(5) 
                      }}
                    </span>
                  </li>
                  <li>
                    Total
                    <span class="float-end">
                      {{ 
                        formatCurrency((paymentRequestData.accountDetails.paymentAmount + 5)) 
                      }}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-4" v-if="payMethod == 'CC'">
          <Form @submit="onSubmit" :validation-schema="validationSchemaCard">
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

              <!-- Submit button -->
              <div class="form-floating col-lg-6 offset-lg-3 mt-4">
                <p>
                  By clicking " Submit Payment ", I authorize to debit my account.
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

              <!-- Submit button -->
              <div class="form-floating col-lg-6 offset-lg-3 mt-4">
                <p>
                  By clicking " Submit Payment ", I authorize to debit my account.
                </p>
                <button type="submit" class="btn btn-primary">
                  Submit Payment
                </button>
              </div>
            </div>
          </Form>
        </div>
      </div>

      <!-- PROVIDE ACCOUNT DETAILS -->
      <div class="card-body py-4" v-else>
        <!-- ACH Transaction -->
        <div class="mt-4">
          <Form @submit="onSubmit" :validation-schema="validationSchemaAch">
            <div class="row">
              <!-- Submit button -->
              <div class="form-floating col-lg-6 offset-lg-3 mt-4">
                <p>
                  Please provide the account details where you want the above amount to be credited towards.
                </p>
              </div>
              
              <h6 class="offset-lg-3 col-lg-6 subTitle">ACH Account Details</h6>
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

              <!-- Submit button -->
              <div class="form-floating col-lg-6 offset-lg-3 mt-4">
                <p>
                  By clicking " Submit Account Details ", I authorize to credit this account.
                </p>
                <button type="submit" class="btn btn-primary">
                  Submit Account Details
                </button>
              </div>
            </div>
          </Form>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.activePayment {
  border-color: #006269;
}
</style>
