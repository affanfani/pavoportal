import { defineStore } from 'pinia'

export const useMainStore = defineStore('main', {
  
  state: () => ({

  }),

  actions: {
  },

  getters: {

  },

  persist: {
    storage: localStorage,
    key: 'pavoMain',
  },

})