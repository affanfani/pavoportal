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
</script>


<template>
  <div class="card my-4 cardPavo boxShadow">
    <h5 class="card-header">
      <div class="float-start">Policies</div>
    </h5>
    <div class="card-body">
      <div class="row">
        <!-- Add Note Section -->
        <div class="col-lg d-flex">
          <div class="card my-2 flex-fill">
            <div class="card-body">
              <h5 class="card-title subTitle">Policies</h5>
              <div class="form-group">




                

              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>




</template>