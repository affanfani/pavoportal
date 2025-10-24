import { ref } from "vue";

const isLoading = ref(false);
const loadingText = ref("");

export function useLoader() {
  function showLoader(text = "Loading...") {
    isLoading.value = true;
    loadingText.value = text;
  }

  function hideLoader() {
    isLoading.value = false;
    loadingText.value = "";
  }

  return { isLoading, loadingText, showLoader, hideLoader };
}
