<script setup>
// getting props
const props = defineProps(["status"]);

// Status Text depending on status
const steps = {
  created: "Select Quote",
  quoteAccepted: "Broker Quote Accepted",
  pendingApproval: ['pendingApproval', 'activated'].includes(props.status) ? "Insured Accepted" : "Waiting for Insured",
  activated: "Approved",
};

// Status Number depending on status
const stepperStatus = {
  created: 1,
  quoteAccepted: 2,
  pendingApproval: 3,
  activated: 4,
};
</script>

<template>
  <div class="container padding-bottom-3x mb-1">
    <div class="card mb-3">
      <div class="card-body">
        <div
          class="steps d-flex flex-wrap flex-sm-nowrap justify-content-between padding-top-2x"
        >
          <div
            v-for="(step, key, index) in steps"
            :key="key"
            :class="{
              step: true,
              completed: index + 1 <= stepperStatus[status] ? true : false,
            }"
          >
            <div class="step-icon-wrap">
              <div class="step-icon"></div>
            </div>
            <small class="xs-text">{{ step }}</small>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.steps .step {
  display: block;
  width: 100%;
  text-align: center;
}

.steps .step .step-icon-wrap {
  display: block;
  position: relative;
  width: 100%;
  height: 20px;
  text-align: center;
}

.steps .step .step-icon-wrap::before,
.steps .step .step-icon-wrap::after {
  display: block;
  position: absolute;
  top: 50%;
  width: 50%;
  height: 3px;
  margin-top: -1px;
  background-color: #e1e7ec;
  content: "";
  z-index: 1;
}

.steps .step .step-icon-wrap::before {
  left: 0;
}

.steps .step .step-icon-wrap::after {
  right: 0;
}

.steps .step .step-icon {
  display: inline-block;
  position: relative;
  width: 20px;
  height: 20px;
  border: 1px solid #e1e7ec;
  border-radius: 50%;
  background-color: #f5f5f5;
  color: #374250;
  font-size: 38px;
  line-height: 81px;
  z-index: 5;
}

.steps .step .step-title {
  margin-top: 16px;
  margin-bottom: 0;
  color: #606975;
  font-size: 14px;
  font-weight: 500;
}

.steps .step:first-child .step-icon-wrap::before {
  display: none;
}

.steps .step:last-child .step-icon-wrap::after {
  display: none;
}

.steps .step.completed .step-icon-wrap::before,
.steps .step.completed .step-icon-wrap::after {
  background-color: var(--main-color-light);
}

.steps .step.completed .step-icon {
  border-color: var(--main-color-light);
  background-color: var(--main-color-light);
  color: #fff;
}

@media (max-width: 576px) {
  .flex-sm-nowrap .step .step-icon-wrap::before,
  .flex-sm-nowrap .step .step-icon-wrap::after {
    display: none;
  }
}

@media (max-width: 768px) {
  .flex-md-nowrap .step .step-icon-wrap::before,
  .flex-md-nowrap .step .step-icon-wrap::after {
    display: none;
  }
}

@media (max-width: 991px) {
  .flex-lg-nowrap .step .step-icon-wrap::before,
  .flex-lg-nowrap .step .step-icon-wrap::after {
    display: none;
  }
}

@media (max-width: 1200px) {
  .flex-xl-nowrap .step .step-icon-wrap::before,
  .flex-xl-nowrap .step .step-icon-wrap::after {
    display: none;
  }
}

.bg-faded,
.bg-secondary {
  background-color: #f5f5f5 !important;
}
</style>
