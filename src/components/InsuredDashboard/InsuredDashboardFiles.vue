<script setup>
import { computed, ref, defineProps, watch, onMounted } from "vue";
import { useInsuredStore } from "../../stores/insuredStore";
import { useApplicationStore } from "../../stores/applicationStore";
import GenericLoader from "../Loaders/GenericLoader.vue";

const props = defineProps({
    appUid: {
        type: String,
        required: true
    }
});

// Loading Stores
const insuredStore = useInsuredStore();
const applicationStore = useApplicationStore();

const isLoading = computed(() => insuredStore.getIsLoadingFiles);
const filesData = computed(() => insuredStore.getApplicationFiles);
const files = computed(() => Array.isArray(filesData.value) ? filesData.value : filesData.value?.files || []);

// File type options - same as in admin-dashboard
const fileTypeOptions = [
  'Signed PFA',
  'Dec Page / Invoice',
  'Policy',
  'Broker communication',
  'Insured communication',
  'Finance company communication',
  'Payment',
  'Cancellation',
  'Other'
];

// View file
const viewFile = async (fileId) => {
  const url = await insuredStore.getFilePresignedUrl(props.appUid, fileId);
  if (url) {
    window.open(url, "_blank");
  }
};

onMounted(async () => {
    if (props.appUid) {
        try {
            await insuredStore.getFiles(props.appUid);
        } catch (e) {
            console.log('Error to get files:', e);
        }              
    }
});

watch(() => props.appUid, async (newVal) =>{
    if (newVal) {
        try {
            await insuredStore.getFiles(newVal);
        } catch (e) {
            console.log('Error to get files:', e);
        }         
    }
});
</script>

<template>
  <div class="card my-4 cardPavo boxShadow">
    <h5 class="card-header">
      <div class="float-start">Files</div>
    </h5>
    <div class="card-body">
      <div class="row"> 
        <!-- Files Table -->
        <div class="col-lg-12 d-flex">
          <div class="card my-2 flex-fill">
            <div class="card-body">
              <GenericLoader
                v-if="isLoading"
                loading-text="Loading Files ..."
              />
              <div v-else style="overflow-x: auto; width: 100%">
                <h5 class="card-title subTitle">Files</h5>
                <div v-if="files.length === 0" class="text-muted">
                  No files uploaded
                </div>
                <table v-else class="table">
                  <thead>
                  <tr>
                    <th scope="col" style="width: 10%">Uploaded</th>
                    <th scope="col" style="width: 30%">Type</th>
                    <th scope="col" style="width: 40%">Name</th>
                    <th scope="col" style="width: 20%">Actions</th>
                  </tr>
                  </thead>
                  <tbody>
                  <tr v-for="(file, index) in files" :key="index">
                    <td style="width: 20%; white-space: nowrap">
                    {{ new Date(file.createdAt).toLocaleDateString("en-US", { timeZone: "UTC" }) }}
                    </td>
                    <td style="width: 20%; white-space: nowrap">
                    <!-- Show dropdown only if file has an ID, otherwise just show text -->
                    <select
                      v-if="file.id"
                      class="form-select form-select-sm"
                      @change="editFile(file.id, $event.target.value)"
                      style="white-space: nowrap; width: 100%"
                    >
                      <option
                      v-for="(option, index) in fileTypeOptions"
                      :key="index"
                      :value="option"
                      :selected="file.type === option"
                      style="white-space: nowrap"
                      >
                      {{ option }}
                      </option>
                    </select>
                    <span v-else>{{ file.type }}</span>
                    </td>
                    <td
                    style="
                      max-width: 250px;
                      white-space: nowrap;
                      overflow: hidden;
                      text-overflow: ellipsis;
                    "
                    :title="file.name"
                    >
                    {{ file.name }}
                    </td>
                    <td style="width: 20%; white-space: nowrap">
                    <a
                      href="#"
                      class="me-2"
                      @click.prevent="viewFile(file.id)"
                      style="color: black"
                      >View</a
                    >                    
                    </td>
                  </tr>
                  </tbody>
                </table>  
              </div>
            </div>
          </div>
        </div>


      </div>
    </div>
  </div>

  <div
    class="modal fade"
    :class="{ show: showDeleteModal }"
    style="display: block"
    tabindex="-1"
    role="dialog"
    v-if="showDeleteModal"
  >
    <div class="modal-dialog" role="document">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Confirm Deletion</h5>
          <button
            type="button"
            class="btn-close"
            @click="showDeleteModal = false"
            aria-label="Close"
          ></button>
        </div>
        <div class="modal-body">
          <p>Are you sure you want to Delete this file?</p>
        </div>
        <div class="modal-footer">
          <button
            type="button"
            class="btn btn-secondary"
            @click="showDeleteModal = false"
          >
            Cancel
          </button>
          <button type="button" class="btn btn-primary" @click="confirmDelete">
            Delete
          </button>
        </div>
      </div>
    </div>
  </div>

  <div v-if="showEditModal">
    <div
      class="modal fade"
      :class="{ show: showEditModal }"
      style="display: block"
      tabindex="-1"
      role="dialog"
    >
      <div class="modal-dialog" role="document">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Confirm Updation</h5>
            <button
              type="button"
              class="btn-close"
              @click="showEditModal = false"
              aria-label="Close"
            ></button>
          </div>
          <div class="modal-body">
            <p>
              Are you sure you want to change the type of this file?
            </p>
          </div>
          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-secondary"
              @click="showEditModal = false"
            >
              Cancel
            </button>
            <button type="button" class="btn btn-primary" @click="confirmEdit">
              Update
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
