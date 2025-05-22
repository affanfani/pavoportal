<script setup>
import { computed, ref , onMounted} from "vue";
import { useApplicationStore } from "@/stores/applicationStore";
import GenericLoader from "../Loaders/GenericLoader.vue";

const props = defineProps(["appUid"]);
const applicationStore = useApplicationStore();

const isLoading = computed(() => applicationStore.getIsLoadingNotes);
const notesData = computed(() => applicationStore.getApplicationNotes);


const notes = computed(() => notesData.value || []);
console.log (notes,"the notes")

const noteText = ref("");
const noteSelected = ref(null);
const showDeleteModal = ref(false);


// Add note to the list
const addNote = async () => {
  if (noteText.value.trim()) {
    await applicationStore.saveNote(props.appUid, noteText.value);
    await applicationStore.getNotes(props.appUid);
    noteText.value = "";
  }
};

onMounted(async () => {
  if (props.appUid) {
    // get notes
    await applicationStore.getNotes(props.appUid);
  }
});

// Delete note
const deleteNote = (note) => {
  // Don't allow deletion if created_by is "Customer Service"
  if (note.created_by == "Customer Service") {
    return;
  }
  noteSelected.value = note.id;
  showDeleteModal.value = true;
};

const confirmDelete = async () => {
  showDeleteModal.value = false;
  if (noteSelected.value) {
    await applicationStore.deleteNote(noteSelected.value);
    await applicationStore.getNotes(props.appUid);
  }
};

const formatDate = (dateString) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("en-US");
};

</script>


<template>
  <div class="card my-4 cardPavo boxShadow">
    <h5 class="card-header">
      <div class="float-start">Notes</div>
    </h5>
    <div class="card-body">
      <div class="row">
        <!-- Add Note Section -->
        <div class="col-lg-4 d-flex">
          <div class="card my-2 flex-fill">
            <div class="card-body">
              <h5 class="card-title subTitle">Add a note</h5>
              <div class="form-group">
                <textarea 
                  class="form-control" 
                  v-model="noteText" 
                  rows="5" 
                  placeholder="Enter your note here..."></textarea>
              </div>
              <div class="text-end mt-3">
                <button class="btn btn-primary" @click="addNote">Add Note</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Notes Table -->
        <div class="col-lg-8 d-flex">
          <div class="card my-2 flex-fill">
            <div class="card-body" style="position: relative; ">
              <GenericLoader v-if="isLoading" loading-text="Loading Notes ..." /> 
          <div v-else>
            <h5
              class="card-title subTitle"
              style="position: absolute; top: 1rem; left: 1rem; background: white; z-index: 2; padding-right: 1rem;"
            >
              Notes
            </h5>
            <div
              v-if="notes.length > 0" style="max-height: 200px; overflow-y: auto; margin-top: 2.5rem; border-top: 1px solid #ccc;">
                <table class="table" style="width: 100%;">
                  <thead>
                    <tr>
                      <th style="position: sticky; top: 0; background: white; z-index: 1; width: 15%;">Uploaded</th>
                      <th style="position: sticky; top: 0; background: white; z-index: 1; width: 20%;">Author</th>
                      <th style="position: sticky; top: 0; background: white; z-index: 1; width: 55%;">Note Details</th>
                      <th style="position: sticky; top: 0; background: white; z-index: 1; width: 10%;">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(note, index) in notes" :key="index">
                      <td style="white-space: nowrap">
                        {{ formatDate(note.created_at) }}
                      </td>
                      <td style="white-space: nowrap">
                        {{ note.created_by }}
                      </td>
                      <td>
                        {{ note.description }}
                      </td>
                      <td style="white-space: nowrap">
                        <i class="bi bi-trash" @click="deleteNote(note)"></i>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div v-else class="text-muted" style="margin-top: 2.5rem;">No notes added</div>
            </div>
          </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Delete Confirmation Modal -->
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
          <p>Are you sure you want to Delete this note?</p>
        </div>
        <div class="modal-footer">
          <button
            type="button"
            class="btn"
            style="background-color: #FFCC00; color: black"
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

  <!-- Edit Note Modal -->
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
          <h5 class="modal-title">Edit Note</h5>
          <button
            type="button"
            class="btn-close"
            @click="showEditModal = false"
            aria-label="Close"
          ></button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <textarea 
              class="form-control" 
              v-model="editNoteText" 
              rows="5"></textarea>
          </div>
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