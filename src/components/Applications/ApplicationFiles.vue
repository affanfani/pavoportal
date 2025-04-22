<script setup>
import { computed, ref } from "vue";
import { useApplicationStore } from "@/stores/applicationStore";
import GenericLoader from "../Loaders/GenericLoader.vue";

const props = defineProps(["appUid"]);
const applicationStore = useApplicationStore();

const isLoading = computed(() => applicationStore.getIsLoadingFiles);
const filesData = computed(() => applicationStore.getApplicationFiles);
const files = computed(() => filesData.value.files);

const fileSelected = ref(null);
const fileTypeSelected = ref(null);

const showDeleteModal = ref(false);
const showEditModal = ref(false);

const fileUploadLoading = ref(false);
const fileDeleteLoading = ref(false);
const fileUpdateLoading = ref(false);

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

// Function to handle file drop
const handleFileDrop = (event) => {
  event.preventDefault();
  const droppedFile = event.dataTransfer.files[0];
  addFile(droppedFile);
};

// Function to handle file selection
const handleFileChange = (event) => {
  const selectedFile = event.target.files[0];
  addFile(selectedFile);
};

// Function to trigger file input
const triggerFileInput = () => {
  document.querySelector('input[type="file"]').click();
};

// Add file to the list
const addFile = async (file) => {
  if (file) {
    try {
      fileUploadLoading.value = true;
      await applicationStore.saveFile(props.appUid, "Signed PFA", file);
      await applicationStore.getFiles(props.appUid);
    } finally {
      fileUploadLoading.value = false;
    }
  }
};

const confirmDelete = async () => {
  showDeleteModal.value = false;
  if (fileSelected.value) {
    try {
      fileDeleteLoading.value = true;
      await applicationStore.deleteFile(fileSelected.value);
      await applicationStore.getFiles(props.appUid);
    } finally {
      fileDeleteLoading.value = false;
    }
  }
};

const editFile = async (fileID, fileType) => {
  fileSelected.value = fileID;
  fileTypeSelected.value = fileType;
  showEditModal.value = true;
};

const confirmEdit = async () => {
  showEditModal.value = false;
  if (fileSelected.value) {
    try {
      fileUpdateLoading.value = true;
      await applicationStore.updateFileType(
        fileSelected.value,
        fileTypeSelected.value
      );
      await applicationStore.getFiles(props.appUid);
    } finally {
      fileUpdateLoading.value = false;
    }
  }
};

// Remove file from the list
const deleteFile = async (fileID) => {
  fileSelected.value = fileID;
  showDeleteModal.value = true;
};

// View file
const viewFile = (fileUrl) => {
  window.open(fileUrl, "_blank");
};
</script>

<template>
  <div class="card my-4 cardPavo boxShadow">
    <h5 class="card-header">
      <div class="float-start">Files</div>
    </h5>
    <div class="card-body">
      <div class="row">
        <!-- Upload Section -->
        <div class="col-lg-4 d-flex">
          <div class="card my-2 flex-fill">
            <div class="card-body">
              <h5 class="card-title subTitle">Upload File(s).</h5>
              <div v-if="fileUploadLoading">
                <GenericLoader logoHeight="30vh" loadingText="Uploading file..." />
              </div>
              <div
                v-else
                class="text-center py-5 px-4"
                style="border: 2px dashed #6c757d"
                @dragover.prevent
                @drop.prevent="handleFileDrop"
              >
                <div
                  class="bg-secondary text-white fw-bold rounded p-2 shadow"
                  @click="triggerFileInput"
                >
                  Drag Signed PFA or Select file from device
                </div>
                <input type="file" @change="handleFileChange" hidden />
              </div>
            </div>
          </div>
        </div>

        <!-- Files Table -->
        <div class="col-lg-8 d-flex">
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
                          @click.prevent="viewFile(file.url)"
                          style="color: black"
                          >View</a
                        >
                        <i class="bi bi-trash" @click="deleteFile(file.id)"></i>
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

  <div
    class="modal fade"
    :class="{ show: showEditModal }"
    style="display: block"
    tabindex="-1"
    role="dialog"
    v-if="showEditModal"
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
</template>
