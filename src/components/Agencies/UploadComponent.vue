<script setup>
import { ref, computed, onBeforeMount } from 'vue';
import { useFileUploadStore } from '@/stores/fileUploadStore';
import { useToastStore } from '@/stores/toastStore';
import { useAgencyStore } from '@/stores/agencyStore';


const fileUploadStore = useFileUploadStore();
const agencyStore = useAgencyStore();
const toastStore = useToastStore();

const isLoading = ref(false);
const isHovered = ref(false);
const fileInput = ref(null);

onBeforeMount(async () => {
  await agencyStore.getLogoFile();
});

// Trigger file input click
const triggerFileInput = () => {
  fileInput.value.click();
};

// Handle file input change
const handleFileChange = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  isLoading.value = true;
  try {
    const uploadedFileName = await fileUploadStore.uploadFile(file);
    if (uploadedFileName) {
      await agencyStore.uploadLogo(uploadedFileName);
    }
  } catch (error) {
    toastStore.showToastNotification(
      "Error While Uploading File",
      "Some Error occured while uploading file"
    );
  } finally {
    isLoading.value = false;
  }
};

// Computed property to get the current logo URL
const currentImageUrl = computed(() => agencyStore.logo_url)
</script>

<template>
  <div class="upload-container">
    <div
      class="image-wrapper"
      @mouseover="isHovered = true"
      @mouseleave="isHovered = false"
      :class="{ 'no-image': !currentImageUrl }"
    >
      <!-- Display the logo image or default boundary -->
      <img
        v-if="currentImageUrl"
          :src="currentImageUrl"
          alt="Agency Logo"
          class="logo-image"
        />
      
      <!-- Show "Add" icon if there's no image -->
      <div v-else class="placeholder">   
          <h5 class="pt-4 text-center"><i class="bi bi-cloud-upload" style="color: green; text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);font-weight: bold;"></i></h5> 
          <h6 class="text-center">Upload Logo</h6>
      </div>

      <!-- Hidden file input for selecting the file -->
      <input
        type="file"
        ref="fileInput"
        class="file-input"
        @change="handleFileChange"
        accept="image/*"
      />

      <!-- Button to trigger the file input -->
      <button
        class="upload-button"
        @click="triggerFileInput"
        :disabled="isLoading"
        v-if="isHovered || !currentImageUrl"
      >
        <i class="fas fa-pencil-alt"></i>
        {{ isLoading ? 'Uploading...' : currentImageUrl ? 'Change Logo' : 'Upload Logo' }}
      </button>
    </div>
  </div>
</template>


<style scoped>
.upload-container {
  display: flex;
  justify-content: center;
  align-items: center;
}

.image-wrapper {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  overflow: hidden;
  transition: border 0.3s ease-in-out;
}

.logo-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.placeholder {
  /* display: flex; */
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  border: 4px solid #006269;
  border-radius: 50%;
  color: #030202;
  background-color: #e0e0e0;
}

.file-input {
  display: none;
}

.upload-button {
  position: absolute;
  bottom: 10px;
  left: 50%;
  transform: translateX(-50%);
  background-color: rgba(0, 0, 0, 0.7);
  color: white;
  border: none;
  padding: 6px 12px;
  cursor: pointer;
  border-radius: 5px;
  font-size: 12px;
  display: flex;
  align-items: center;
  opacity: 0;
  transition: opacity 0.3s ease-in-out;
}

.image-wrapper:hover .upload-button {
  opacity: 1;
}

.upload-button:disabled {
  background-color: rgba(0, 0, 0, 0.4);
  cursor: not-allowed;
}

.upload-button i {
  margin-right: 5px;
}
</style>
