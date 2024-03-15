import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', {
  
  state: () => ({

    userAuthData: null,    

    userLoginSignupEmail: null,
    userWaitingMagicLink: false,
    userHasBeenInvited: false,
    userHasBeenApproved: false,

  }),

  actions: {
    sendMagicLink(userEmail){
      this.userLoginSignupEmail = userEmail
      this.userWaitingMagicLink = true
      return
      // userIsFound = axios Call to API
      // if (userIsFound) {
      //   this.signInUser(userIsFound)
      // }
    },
    reSendMagicLink(){
      this.userLoginSignupEmail
      return
      // userIsFound = axios Call to API
      // if (userIsFound) {
      //   this.signInUser(userIsFound)
      // }
    },

    signInUser(userFound){
      this.userWaitingMagicLink = false
      this.userAuthData = true
      router.push('/profile')
    },

    signOutUser(){
      this.userWaitingMagicLink = false
      this.userLoginSignupEmail = null
      this.userAuthData = null
    }
  },

  getters: {
    getLoginSignupEmail(state){
      return state.userLoginSignupEmail
    },
    getUserWaitingMagicLink(state){
      return state.userWaitingMagicLink
    },
  },

  persist: {
    storage: localStorage,
    key: 'pavoAuth',
  },

})