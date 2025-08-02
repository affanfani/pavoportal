<!-- @format -->

<script setup>
import { ref, computed } from "vue";
import { useApplicationStore } from "@/stores/applicationStore";
import { useToastStore } from "@/stores/toastStore";
import { idpService } from "@/utils/idpService";
import Dialog from "primevue/dialog";
import Button from "primevue/button";
import ProgressBar from "primevue/progressbar";
import FileUpload from "primevue/fileupload";

// Stores
const applicationStore = useApplicationStore();
const toastStore = useToastStore();

// Emits
const emit = defineEmits(["extraction-complete", "close"]);

// State
const visible = ref(true);
const processing = ref(false);
const extractionResult = ref(null);
const uploadProgress = ref(0);
const extractionProgress = ref(0);
const processingStage = ref(""); // "uploading", "processing", "extracting", "complete"
const confidenceThreshold = 0.7; // Threshold for highlighting low confidence fields

// File upload handler
const onFileSelect = async (event) => {
  const file = event.files[0];
  if (!file) return;
  
  // Validate file type
  if (file.type !== "application/pdf") {
    toastStore.addToast({
      severity: "error",
      summary: "Invalid File Type",
      detail: "Please upload a PDF file",
      life: 5000
    });
    return;
  }
  
  // Validate file size (500MB max)
  const maxSize = 500 * 1024 * 1024;
  if (file.size > maxSize) {
    toastStore.addToast({
      severity: "error",
      summary: "File Too Large",
      detail: "Maximum file size is 500MB",
      life: 5000
    });
    return;
  }
  
  await processDocument(file);
};

// Process document
const processDocument = async (file) => {
  processing.value = true;
  processingStage.value = "uploading";
  uploadProgress.value = 0;
  
  try {
    // Step 1: Upload file to IDP service
    // Simulate upload progress
    const uploadInterval = setInterval(() => {
      if (uploadProgress.value < 90) {
        uploadProgress.value += 10;
      }
    }, 200);
    
    const uploadResponse = await idpService.uploadDocument(file);
    
    clearInterval(uploadInterval);
    uploadProgress.value = 100;
    
    if (!uploadResponse.data.job_id) {
      throw new Error("Failed to upload document");
    }
    
    // Step 2: Process document for portal
    processingStage.value = "processing";
    extractionProgress.value = 0;
    
    const processResponse = await idpService.processDocumentForPortal({
      job_id: uploadResponse.data.job_id,
      s3_bucket: uploadResponse.data.s3_bucket,
      s3_key: uploadResponse.data.s3_key
    });
    
    // Poll for completion
    await pollForCompletion(uploadResponse.data.job_id);
    
  } catch (error) {
    console.error("Document processing error:", error);
    toastStore.addToast({
      severity: "error",
      summary: "Processing Failed",
      detail: error.response?.data?.detail || "Failed to process document",
      life: 5000
    });
    processing.value = false;
    processingStage.value = "";
  }
};

// Poll for processing completion
const pollForCompletion = async (jobId) => {
  const maxAttempts = 60; // 60 seconds timeout
  let attempts = 0;
  
  processingStage.value = "extracting";
  
  const pollInterval = setInterval(async () => {
    attempts++;
    
    // Update progress
    extractionProgress.value = Math.min((attempts / maxAttempts) * 100, 95);
    
    try {
      const response = await idpService.getJobStatus(jobId);
      
      if (response.data.status === "completed") {
        clearInterval(pollInterval);
        extractionProgress.value = 100;
        processingStage.value = "complete";
        
        // Get portal-formatted data
        const portalResponse = await idpService.processDocumentForPortal({
          job_id: jobId,
          s3_bucket: response.data.s3_bucket,
          s3_key: response.data.s3_key
        });
        
        extractionResult.value = portalResponse.data;
        processing.value = false;
        
        toastStore.addToast({
          severity: "success",
          summary: "Extraction Complete",
          detail: "Document processed successfully",
          life: 3000
        });
        
      } else if (response.data.status === "failed") {
        clearInterval(pollInterval);
        throw new Error(response.data.error_message || "Processing failed");
      }
      
    } catch (error) {
      clearInterval(pollInterval);
      console.error("Polling error:", error);
      throw error;
    }
    
    if (attempts >= maxAttempts) {
      clearInterval(pollInterval);
      throw new Error("Processing timeout");
    }
    
  }, 1000);
};

// Apply extracted data to form
const applyToForm = () => {
  if (!extractionResult.value || !extractionResult.value.extraction_success) {
    return;
  }
  
  emit("extraction-complete", extractionResult.value);
  visible.value = false;
};

// Get confidence class for styling
const getConfidenceClass = (confidence) => {
  if (confidence >= 0.9) return "confidence-high";
  if (confidence >= confidenceThreshold) return "confidence-medium";
  return "confidence-low";
};

// Get confidence label
const getConfidenceLabel = (confidence) => {
  if (confidence >= 0.9) return "High";
  if (confidence >= confidenceThreshold) return "Medium";
  return "Low";
};

// Format field value for display
const formatFieldValue = (value) => {
  if (value === null || value === undefined) return "Not found";
  if (typeof value === "object") return JSON.stringify(value);
  return value;
};

// Close dialog
const closeDialog = () => {
  visible.value = false;
  emit("close");
};
</script>

<template>
  <Dialog
    v-model:visible="visible"
    modal
    header="Extract Document Data"
    :style="{ width: '50vw' }"
    :breakpoints="{ '960px': '75vw', '640px': '90vw' }"
    @hide="closeDialog"
  >
    <!-- Upload Section -->
    <div v-if="!processing && !extractionResult" class="upload-section">
      <div class="upload-instructions">
        <p class="mb-3">
          Upload an insurance quote or policy document to automatically extract and fill form data.
        </p>
        <ul class="feature-list">
          <li><i class="bi bi-check-circle-fill text-success"></i> Supports PDF documents up to 500MB</li>
          <li><i class="bi bi-check-circle-fill text-success"></i> Extracts agency, insured, and policy information</li>
          <li><i class="bi bi-check-circle-fill text-success"></i> Shows confidence scores for each field</li>
          <li><i class="bi bi-check-circle-fill text-success"></i> Review and edit before applying</li>
        </ul>
      </div>
      
      <FileUpload
        mode="basic"
        accept="application/pdf"
        :maxFileSize="524288000"
        @select="onFileSelect"
        :auto="true"
        chooseLabel="Select PDF Document"
        class="mt-4"
      />
    </div>
    
    <!-- Processing Section -->
    <div v-if="processing" class="processing-section">
      <div class="text-center mb-4">
        <div v-if="processingStage === 'uploading'">
          <i class="bi bi-cloud-upload text-primary" style="font-size: 3rem;"></i>
          <h5 class="mt-3">Uploading Document...</h5>
          <ProgressBar :value="uploadProgress" class="mt-3" />
        </div>
        
        <div v-else-if="processingStage === 'processing'">
          <i class="bi bi-gear-fill text-primary spinning" style="font-size: 3rem;"></i>
          <h5 class="mt-3">Processing Document...</h5>
          <p class="text-muted">Analyzing document structure</p>
        </div>
        
        <div v-else-if="processingStage === 'extracting'">
          <i class="bi bi-file-earmark-text text-primary" style="font-size: 3rem;"></i>
          <h5 class="mt-3">Extracting Data...</h5>
          <p class="text-muted">Using AI to extract form fields</p>
          <ProgressBar :value="extractionProgress" class="mt-3" />
        </div>
      </div>
    </div>
    
    <!-- Results Section -->
    <div v-if="extractionResult && extractionResult.extraction_success" class="results-section">
      <div class="extraction-summary mb-4">
        <h5>Extraction Summary</h5>
        <div class="summary-stats">
          <span class="stat">
            <i class="bi bi-check-circle text-success"></i>
            {{ extractionResult.extraction_summary.total_fields_extracted }} fields extracted
          </span>
          <span class="stat">
            <i class="bi bi-exclamation-triangle text-warning"></i>
            {{ extractionResult.missing_required.length }} missing fields
          </span>
        </div>
      </div>
      
      <!-- Agency Information -->
      <div v-if="extractionResult.portal_data.agency" class="extracted-section">
        <h6>Agency Information</h6>
        <div class="extracted-fields">
          <div class="field-row">
            <span class="field-label">Agency Name:</span>
            <span :class="['field-value', getConfidenceClass(extractionResult.confidence_map['agency.name'])]">
              {{ formatFieldValue(extractionResult.portal_data.agency.name) }}
              <span class="confidence-badge">
                {{ getConfidenceLabel(extractionResult.confidence_map['agency.name']) }}
              </span>
            </span>
          </div>
        </div>
      </div>
      
      <!-- Insured Information -->
      <div v-if="extractionResult.portal_data.insured" class="extracted-section">
        <h6>Insured Information</h6>
        <div class="extracted-fields">
          <div class="field-row">
            <span class="field-label">Name:</span>
            <span :class="['field-value', getConfidenceClass(extractionResult.confidence_map['insured.contact.name'])]">
              {{ formatFieldValue(extractionResult.portal_data.insured.contact?.name) }}
              <span class="confidence-badge">
                {{ getConfidenceLabel(extractionResult.confidence_map['insured.contact.name']) }}
              </span>
            </span>
          </div>
          <div class="field-row">
            <span class="field-label">Phone:</span>
            <span :class="['field-value', getConfidenceClass(extractionResult.confidence_map['insured.contact.phone'])]">
              {{ formatFieldValue(extractionResult.portal_data.insured.contact?.phone) }}
            </span>
          </div>
          <div class="field-row">
            <span class="field-label">Email:</span>
            <span :class="['field-value', getConfidenceClass(extractionResult.confidence_map['insured.contact.email'])]">
              {{ formatFieldValue(extractionResult.portal_data.insured.contact?.email) }}
            </span>
          </div>
          <div v-if="extractionResult.portal_data.insured.address" class="field-row">
            <span class="field-label">Address:</span>
            <span :class="['field-value', getConfidenceClass(extractionResult.confidence_map['insured.address.address1'])]">
              {{ formatFieldValue(extractionResult.portal_data.insured.address.address1) }}
              {{ extractionResult.portal_data.insured.address.city }},
              {{ extractionResult.portal_data.insured.address.state }}
              {{ extractionResult.portal_data.insured.address.zip }}
            </span>
          </div>
        </div>
      </div>
      
      <!-- Policy Information -->
      <div v-if="extractionResult.portal_data.policies && extractionResult.portal_data.policies.length > 0" class="extracted-section">
        <h6>Policy Information</h6>
        <div class="extracted-fields">
          <div class="field-row">
            <span class="field-label">Effective Date:</span>
            <span :class="['field-value', getConfidenceClass(extractionResult.confidence_map['policies[0].effectiveDate'])]">
              {{ formatFieldValue(extractionResult.portal_data.policies[0].effectiveDate) }}
            </span>
          </div>
          <div class="field-row">
            <span class="field-label">Premium:</span>
            <span :class="['field-value', getConfidenceClass(extractionResult.confidence_map['policies[0].premium'])]">
              ${{ formatFieldValue(extractionResult.portal_data.policies[0].premium) }}
            </span>
          </div>
        </div>
      </div>
      
      <!-- Missing Fields -->
      <div v-if="extractionResult.missing_required.length > 0" class="missing-fields-section">
        <h6 class="text-warning">Missing Required Fields</h6>
        <p class="text-muted">The following fields will need to be filled manually:</p>
        <ul>
          <li v-for="field in extractionResult.missing_required" :key="field">
            {{ field.replace(/\[|\]|policies0\./g, '').replace(/\./g, ' ') }}
          </li>
        </ul>
      </div>
    </div>
    
    <!-- Footer Actions -->
    <template #footer>
      <Button label="Cancel" @click="closeDialog" text />
      <Button 
        v-if="extractionResult && extractionResult.extraction_success"
        label="Apply to Form" 
        @click="applyToForm" 
        :disabled="processing"
      />
    </template>
  </Dialog>
</template>

<style scoped>
.upload-instructions {
  text-align: center;
  padding: 1rem;
}

.feature-list {
  list-style: none;
  padding: 0;
  text-align: left;
  max-width: 400px;
  margin: 0 auto;
}

.feature-list li {
  margin: 0.5rem 0;
}

.processing-section {
  padding: 2rem;
}

.spinning {
  animation: spin 2s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.extraction-summary {
  background-color: #f8f9fa;
  padding: 1rem;
  border-radius: 8px;
}

.summary-stats {
  display: flex;
  gap: 2rem;
  margin-top: 0.5rem;
}

.stat {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.extracted-section {
  margin-bottom: 1.5rem;
  padding: 1rem;
  background-color: #fafafa;
  border-radius: 8px;
}

.extracted-section h6 {
  margin-bottom: 1rem;
  color: #333;
}

.extracted-fields {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.field-row {
  display: flex;
  align-items: center;
}

.field-label {
  font-weight: 500;
  width: 140px;
  flex-shrink: 0;
}

.field-value {
  flex: 1;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  position: relative;
}

.confidence-high {
  background-color: #d4edda;
  color: #155724;
}

.confidence-medium {
  background-color: #fff3cd;
  color: #856404;
}

.confidence-low {
  background-color: #f8d7da;
  color: #721c24;
}

.confidence-badge {
  font-size: 0.75rem;
  margin-left: 0.5rem;
  font-weight: 500;
}

.missing-fields-section {
  margin-top: 1.5rem;
  padding: 1rem;
  background-color: #fff3cd;
  border-radius: 8px;
}

.missing-fields-section ul {
  margin-bottom: 0;
}
</style>