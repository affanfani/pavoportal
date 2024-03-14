import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', {
  
  state: () => ({
    authUser: null,
  }),

  actions: {
    loginSignupUser(userEmail){ 
      // userIsFound = axios Call to API
      if (userIsFound) {
        this.loginUser(userIsFound)
      }
    },

    loginUser(userFound){
      this.authUser = true
      router.push('/profile')
    },
  },

  persist: {
    storage: localStorage,
    key: 'pavoAuth',
  },

})