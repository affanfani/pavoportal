<script setup>
import DataTable from "primevue/datatable";
import Column from "primevue/column";
</script>

<template>
  <div class="card my-5 boxShadow cardPavo">
    <h6 class="card-header">
      <div class="float-start">Total Applications By Status</div>
    </h6>
    <div class="card-body">
      <DataTable :value="products" removableSort>
        <Column
          field="code"
          header="Total"
          sortable
          style="width: 70%"
        ></Column>
        <Column
          field="name"
          header="Status"
          sortable
          style="width: 30%"
        ></Column>
      </DataTable>
    </div>
  </div>
</template>
