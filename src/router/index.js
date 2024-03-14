import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import ProfileView  from  '../views/ProfileView.vue'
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
    {
      path: '/profile',
      name: 'profile',
      component: ProfileView
    },
  ]
})

router.beforeEach(async (to) => {

  const authStore = useAuthStore()

  var openRoutes = [
    'login',
  ]

  if (authStore.authUser === null && !openRoutes.includes(to.name)) {
    return { name: 'login' }
  }
})

export default router
