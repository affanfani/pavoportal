<script setup>
import { ref } from "vue";
import { useApplicationStore } from "@/stores/applicationStore";

const applicationStore = useApplicationStore();

const files = ref([]);
const uploadedFile = ref(null); // Holds the currently selected file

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
const addFile = (file) => {
  if (file) {
    const uploadedDate = new Date().toISOString().split("T")[0];
    files.value.push({
      uploaded: uploadedDate,
      type: "Signed PFA",
      name: file.name,
      url: URL.createObjectURL(file),
    });
  }
};

// Remove file from the list
const deleteFile = (index) => {
  files.value.splice(index, 1);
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
              <div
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
              <h5 class="card-title subTitle">Files</h5>
              <div v-if="files.length === 0" class="text-muted">
                No files uploaded
              </div>
              <table v-else class="table">
                <thead>
                  <tr>
                    <th scope="col" style="width: 20%">Uploaded</th>
                    <th scope="col" style="width: 20%">Type</th>
                    <th scope="col" style="width: 40%">Name</th>
                    <th scope="col" style="width: 20%">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(file, index) in files" :key="index">
                    <td style="width: 20%">{{ file.uploaded }}</td>
                    <td style="width: 20%">
                      <select class="form-select form-select-sm">
                        <option :selected="file.type === 'Signed PFA'">
                          Signed PFA
                        </option>
                        <option :selected="file.type === 'Dec Page / Invoice'">
                          Dec Page / Invoice
                        </option>
                      </select>
                    </td>
                    <td style="width: 40%">
                      {{ file.name }}
                    </td>
                    <td style="width: 20%">
                      <a
                        href="#"
                        class="me-2"
                        @click.prevent="viewFile(file.url)"
                        style="color: black"
                        >View</a
                      >
                      <i class="bi bi-trash" @click="deleteFile(index)"></i>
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
</template>
