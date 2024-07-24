import { defineStore } from "pinia";

export const useSignatureStore = defineStore("signature", {
  state: () => ({
    //  Current Signature
    signature: [],
  }),

  actions: {
    uploadSignature() {
      console.log("Signature uploaded");
    },
  },

  getters: {
    getCurrentSignature(state) {
      return state.signature;
    },
  },
});
