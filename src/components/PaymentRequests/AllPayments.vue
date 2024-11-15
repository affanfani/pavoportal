<script setup>
import { ref, onBeforeMount, computed } from "vue";
import { usePaymentRequestStore } from "@/stores/paymentRequestStore.js";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import GenericLoader from "../Loaders/GenericLoader.vue";
import router from "../../router";

const paymentStore = usePaymentRequestStore();
const loading = ref(true);
const limit = ref(25);
const searchPayee = ref("");
const searchInsured = ref("");

onBeforeMount(async () => {
    await paymentStore.getPayments();
    loading.value = false;
});

// Transform payment data into the required format
const allPayments = computed(() => {
    const data = paymentStore.allPayments;
    if (!data) return [];

    return data.map((entry) => ({
        uid: entry.payment_uid,
        payeeName: entry.contact_name,
        insuredName: entry.insured_name,
        amount: formatCurrency(entry.payment_amount),
        paymentType: entry.payment_type,
        date: entry.created_at.split("T")[0],
        status: entry.status,
    }));
});

const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(value);
};

// Filtered payments based on search terms
const filteredPayments = computed(() => {
    let payments = allPayments.value;

    // Apply the search filter based on the insuredName field
    if (searchPayee.value) {
        payments = payments.filter((payment) =>
            payment.payeeName.toLowerCase().includes(searchPayee.value.toLowerCase())
        );
    }
    if (searchInsured.value) {
        payments = payments.filter((payment) =>
            payment.insuredName.toLowerCase().includes(searchInsured.value.toLowerCase())
        );
    }

    return payments;
});

const makePayment = () => {
    router.push({ name: "makePayment" })
};

const handleIncreaseLimit = () => {
    limit.value += 25;
};

const handleViewDetails = (paymentRequestUid) => {
  console.log(paymentRequestUid);
  router.push({
    name: "paymentrequestdetails",
    params: { uid: paymentRequestUid },
  });
};

</script>

<template>
    <div class="card my-5 boxShadow cardPavo">
        <h5 class="card-header">
            <div class="float-start">Payments</div>
            <div class="float-end">
                <button @click="makePayment" class="btn btn-info btn-sm">
                    Make Payment
                </button>
            </div>
        </h5>
        <div class="card-body">
            <div class="row mt-2">
                <div class="col-md-6">
                    <input class="form-control mb-4" type="text" v-model="searchPayee" placeholder="Search Payee..." />
                </div>
                <div class="col-md-6">
                    <input class="form-control mb-4" type="text" v-model="searchInsured"
                        placeholder="Search Insured..." />
                </div>
            </div>

            <div v-if="loading">
                <GenericLoader logoHeight="50vh" loadingText="Getting Data ..." />
            </div>

            <div v-else-if="filteredPayments && filteredPayments.length > 0">
                <DataTable :value="filteredPayments.slice(0, limit)" stripedRows removableSort
                    tableStyle="min-width: 100%">
                    <Column field="payeeName" header="Payee" :sortable="true" style="width: 20%" />
                    <Column field="insuredName" header="Insured" :sortable="true" style="width: 20%" />
                    <Column field="amount" header="Amount" :sortable="true" style="width: 15%" />
                    <Column field="paymentType" header="Payment Type" :sortable="true" style="width: 20%" />
                    <Column field="date" header="Date" :sortable="true" style="width: 10%" />
                    <Column field="status" header="Status" :sortable="true" style="width: 8%" />
                    <Column field="payment_uid" style="width: 7%">
                        <template #body="slotProps">
                        <button
                            @click="handleViewDetails(slotProps.data.uid)"
                            class="btn btn-link btn-sm"
                        >
                            View&nbsp;Details
                        </button>
                        </template>
                    </Column>
                </DataTable>

                <div v-if="filteredPayments.length > limit">
                    <button class="btn btn-link w-100" @click="handleIncreaseLimit()">
                        Load more..
                    </button>
                </div>
            </div>

            <div class="text-center" v-else>
                <h5>No Payments Yet</h5>
                <p class="mt-4">
                    Welcome to your Pavo Broker Portal.<br /><br />Here you will see an
                    overview of all your Payments.
                </p>
            </div>
        </div>
    </div>
</template>

<style scoped>
button.btn-sm {
    font-size: 12px;
}

table thead th {
    font-size: 14px;
    font-weight: 500;
    color: #006269 !important;
}

table tbody {
    font-size: 13px;
}
</style>
