import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/authStore";
import LoginView from "@/views/LoginView.vue";
import AgencyView from "@/views/AgencyView.vue";
import PortalView from "@/views/PortalView.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: LoginView,
    },
    {
      path: "/login",
      name: "login",
      component: LoginView,
    },
    {
      path: "/agency",
      name: "agency",
      component: AgencyView,
    },
    {
      path: "/agency/create",
      name: "createagency",
      component: AgencyView,
    },
    {
      path: "/agency/exist",
      name: "agencyexist",
      component: AgencyView,
    },
    {
      path: "/portal",
      name: "portal",
      component: PortalView,
    },
  ],
});

router.beforeEach(async (to) => {
  const authStore = useAuthStore();

  var openRoutes = ["home", "login"];
  var waitingRoutes = ["agency", "createagency", "agencyexist"];

  console.log(to.name);
  console.log("AuthData:" + authStore.userAuth.loginData);
  console.log("Invited:" + authStore.userAuth.isInvited);
  console.log("aproved:" + authStore.userAuth.isApproved);
  console.log("magicLink:" + authStore.userAuth.waitingMagicLink);

  // User has not login Yet
  if (authStore.userAuth.loginData === null && !openRoutes.includes(to.name)) {
    return { name: "home" };
  }

  // User has clicked on magic link but not invited
  if (
    authStore.userAuth.loginData !== null &&
    !authStore.userAuth.isInvited &&
    !waitingRoutes.includes(to.name)
  ) {
    return { name: "agency" };
  }
});

export default router;

// https://stytch.com/v1/magic_links/redirect?public_token=public-token-live-1d293885-12d5-4a82-bcf9-97811cc52736&stytch_token_type=magic_links&token=vF5t0DE5nzJG8k3gZfs59RyCSC-8Lvzp_skbn9BAWYsC
