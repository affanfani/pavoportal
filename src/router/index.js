import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import MainView  from  '../views/MainAppView.vue'
import LoginView    from  '../views/LoginView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: LoginView
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView
    },

  ]
})

router.beforeEach(async (to) => {

  const authStore = useAuthStore()

  var openRoutes = [
    'home',
    'login',
  ]

  if (authStore.authUser === null && !openRoutes.includes(to.name)) {
    return { name: 'home' }
  }
})

export default router

// https://stytch.com/v1/magic_links/redirect?public_token=public-token-live-1d293885-12d5-4a82-bcf9-97811cc52736&stytch_token_type=magic_links&token=vF5t0DE5nzJG8k3gZfs59RyCSC-8Lvzp_skbn9BAWYsC