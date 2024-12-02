<script setup>
import { ref, computed, watch, onBeforeMount } from 'vue';
import { useFileUploadStore } from '@/stores/fileUploadStore';
import { useToastStore } from '@/stores/toastStore';
import { useApplicationStore } from "@/stores/applicationStore";

// const props = defineProps({
//   imageUrl: String,
// });

const fileUploadStore = useFileUploadStore();
const applicationStore = useApplicationStore();
const toastStore = useToastStore();
const loading = ref(true)

const isLoading = ref(false);
const isHovered = ref(false);
const fileInput = ref(null);

onBeforeMount(async () => {
  await applicationStore.getLogoFile();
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
      await applicationStore.uploadLogo(uploadedFileName);
    }
  } catch (error) {
    toastStore.addToast({
      message: 'File upload failed! Please try again.',
      type: 'error',
    });
  } finally {
    isLoading.value = false;
  }
};

// Computed property to get the current logo URL
const currentImageUrl = computed(() => applicationStore.logo_url)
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
        <h1>+ upload your company logo</h1>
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
  justify-content: right;
  align-items: right;
  width: 300px;
  height: 50px;
  border-radius: 0%;
  overflow: hidden;
  transition: border 0.3s ease-in-out;
}

.logo-image {
  /* width: 100%; */
  height: 100%;
  /* object-fit: cover; */
}

.placeholder {
  display: flex;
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
