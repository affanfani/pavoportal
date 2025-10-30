<!-- PolicyDocumentsUploader.vue -->
<!-- @format -->
<script setup>
import { ref, computed } from "vue";
import { Form, Field, ErrorMessage, useForm } from "vee-validate";
import * as yup from "yup";
import { useApplicationStore } from "@/stores/applicationStore";
import GenericLoader from "../Loaders/GenericLoader.vue";


const applicationStore = useApplicationStore();

// ===== Config =====
const MAX_MB = 15;
const MAX_FILES = 10;
const ACCEPT_MIME = "application/pdf";

// ===== State =====
const files = ref([]); // Array<File>
const isDragging = ref(false);
const rejected = ref([]);
const totalSize = computed(() => files.value.reduce((a, f) => a + f.size, 0));

// ===== Validation =====
const validationSchema = yup.object({
  policyPdfs: yup
    .array()
    .of(
      yup
        .mixed()
        .test("isFile", "Invalid file", (v) => v instanceof File)
        .test("type", "Only PDF files are allowed", (v) => !v || v.type === ACCEPT_MIME)
        .test("size", `Max file size is ${MAX_MB} MB`, (v) => !v || v.size <= MAX_MB * 1024 * 1024)
    )
    .min(1, "Please upload at least 1 PDF")
    .max(MAX_FILES, `You can upload up to ${MAX_FILES} PDFs`),
});

// ✅ Usa handleSubmit + initialValues (clave para que sí ejecute el submit)
const { setFieldValue, validateField, handleSubmit } = useForm({
  validationSchema,
  initialValues: { policyPdfs: [] },
});

// ===== Helpers =====
const humanSize = (bytes) => {
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
};

function addFiles(list) {
  rejected.value = [];
  const incoming = Array.from(list || []);
  const next = [...files.value];

  for (const f of incoming) {
    if (f.type !== ACCEPT_MIME) {
      rejected.value.push({ name: f.name, reason: "Not a PDF" });
      continue;
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      rejected.value.push({ name: f.name, reason: `Over ${MAX_MB} MB` });
      continue;
    }
    if (next.length >= MAX_FILES) {
      rejected.value.push({ name: f.name, reason: `Limit ${MAX_FILES}` });
      continue;
    }
    const dup = next.find((x) => x.name === f.name && x.size === f.size);
    if (!dup) next.push(f);
  }

  files.value = next;
  // 🔒 sincroniza con Vee-Validate
  setFieldValue("policyPdfs", files.value);
  validateField("policyPdfs");
}

const onFileSelect = (e) => {
  addFiles(e.target.files);
  e.target.value = "";
};

const onDrop = (e) => {
  e.preventDefault();
  isDragging.value = false;
  addFiles(e.dataTransfer?.files);
};
const onDragOver = (e) => {
  e.preventDefault();
  isDragging.value = true;
};
const onDragLeave = () => (isDragging.value = false);

function removeAt(i) {
  files.value.splice(i, 1);
  setFieldValue("policyPdfs", files.value);
  validateField("policyPdfs");
}

const mergeInsured = (items) => {
  const fields = ["name", "email", "phone", "address", "city", "state", "zip_code"];
  const result = Object.fromEntries(fields.map(f => [f, ""]));

  const notEmpty = v => v !== null && v !== undefined && String(v).trim() !== "";

  for (const field of fields) {
    for (const item of items) {
      const insured = item.insured || {};
      let value = insured[field];

      if (notEmpty(value)) {
        // Si es el campo phone, limpiarlo
        if (field === "phone") {
          // Quita todo excepto dígitos
          const digits = String(value).replace(/\D/g, "");
          // Si hay dígitos, conviértelo a número
          result[field] = digits ? Number(digits) : "";
        } else {
          result[field] = String(value);
        }
        break;
      }
    }
  }

  return result;
};
// ===== Submit =====
// 👉 Usa handleSubmit para que Vee-Validate ejecute tu handler tras validar
const onSubmit = handleSubmit(async (values) => {
  try {
    const selected = Array.isArray(values.policyPdfs) ? values.policyPdfs : [];
    if (!selected.length) return;

    const uploadResponses = {}; 
    const extractedInsuredInfoPDF = [];
    for (const f of selected) {
      if (!(f instanceof File)) {
      console.warn("Skipping non-File value:", f);
      continue;
      }
      const response = await applicationStore.savePolicyPdfs(f); 
      uploadResponses[f.name] = response.s3_key; 
    }

    console.log("All upload responses:", uploadResponses);

    for (const key in uploadResponses) {
      const response = await applicationStore.extractPdfsInfo({s3_key: uploadResponses[key]});
      console.log("Extracted info for", key, ":", response);
      extractedInsuredInfoPDF.push(response);
    }
    console.log(extractedInsuredInfoPDF, "All PDFs info extracted successfully.");

    const allQuotes = extractedInsuredInfoPDF.flatMap(item => item.quotes);

    console.log("All extracted quotes:", allQuotes);


   const insuredProcess = mergeInsured(extractedInsuredInfoPDF);

   console.log("Merged insured data:", insuredProcess);

   applicationStore.processPDFExtracteddata(insuredProcess);
   applicationStore.processPDFExtracteddataQuotes(allQuotes);


    document.getElementById("InsuredInfoBtn")?.click();
  } catch (err) {
    console.error("Upload failed:", err);
  }
});
</script>

<template>
  <div>
   
    <!-- Usa el handler envuelto: onSubmit -->
    <Form @submit="onSubmit" autocomplete="off">
    <div v-if="applicationStore.isNotesLoading" >
      <GenericLoader loading-text="Please wait, our system is processing your documents" />
    </div>
      <div v-else class="row">
        <div class="col-12">
          <!-- Campo "virtual": no bindear field (controlamos por setFieldValue) -->
          <Field name="policyPdfs" type="hidden" />

          <div class="mb-2">
            <div class="alert alert-primary d-flex align-items-center gap-2 mb-0" role="note" aria-live="polite">
              <i class="bi bi-magic"></i>
              <span>Upload your policies documents here and let our AI system help you</span>
            </div>
          </div>

          <!-- Dropzone -->
          <div
            class="mb-3 p-4 border border-2 rounded-3 text-center"
            :class="[
              'dashed-outline',
              isDragging ? 'border-primary bg-light' : 'border-secondary-subtle',
            ]"
            @dragover="onDragOver"
            @dragleave="onDragLeave"
            @drop="onDrop"
            role="button"
            tabindex="0"
            aria-label="Upload Policy PDFs"
          >
            <div class="d-flex flex-column align-items-center justify-content-center">
              <i class="bi bi-file-earmark-pdf fs-1 mb-2"></i>

              <p class="mb-2 fw-semibold">
                Drag Policy PDFs or
                <label
                  for="policyPdfsInput"
                  class="text-primary text-decoration-underline"
                  style="cursor: pointer"
                  >Select files from device</label
                >
              </p>
              <p class="text-muted mb-0">
                Only PDF • Max {{ MAX_MB }} MB each • Up to {{ MAX_FILES }} files
              </p>

              <input
                id="policyPdfsInput"
                type="file"
                accept="application/pdf"
                multiple
                class="d-none"
                @change="onFileSelect"
              />
            </div>
          </div>

          <!-- Rechazados -->
          <div v-if="rejected.length" class="alert alert-warning py-2">
            <ul class="mb-0 small">
              <li v-for="(r, i) in rejected" :key="i">
                {{ r.name }} – {{ r.reason }}
              </li>
            </ul>
          </div>

          <!-- Lista de archivos -->
          <div v-if="files.length" class="card mb-2">
            <div class="card-body p-2">
              <div
                v-for="(f, i) in files"
                :key="f.name + i"
                class="d-flex align-items-center justify-content-between py-1 border-bottom"
                :class="{ 'border-0': i === files.length - 1 }"
              >
                <div class="d-flex align-items-center gap-2">
                  <i class="bi bi-filetype-pdf"></i>
                  <div>
                    <div class="fw-semibold">{{ f.name }}</div>
                    <div class="text-muted small">{{ humanSize(f.size) }}</div>
                  </div>
                </div>
                <button type="button" class="btn btn-outline-danger btn-sm" @click="removeAt(i)">
                  Remove
                </button>
              </div>
              <div class="text-end mt-2 small text-muted">
                Total: {{ humanSize(totalSize) }}
              </div>
            </div>
          </div>

          <ErrorMessage name="policyPdfs" class="text-danger d-block mb-2" />
        </div>

        <div class="col text-center">
          <button
            type="submit"
            id="submitPolicyPdfs"
            class="btn btn-primary mt-2"
            :disabled="applicationStore.isNotesLoading"
          >
            Save & Continue <i class="bi bi-arrow-bar-down"></i>
          </button>
        </div>
      </div>
    </Form>
  </div>
</template>

<style scoped>
.dashed-outline {
  border-style: dashed !important;
  min-height: 120px;
}
</style>
