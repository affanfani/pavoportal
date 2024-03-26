import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/authStore";
import LoginView from "@/views/LoginView.vue";
import AgencyView from "@/views/AgencyView.vue";
import Dashboard from "@/views/PortalView/Dashboard.vue";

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
      path: "/portal/dashboard",
      name: "portal",
      component: Dashboard,
    },
    {
      // Catch Magic Link Auth redirect
      path: "/auth/magiclink",
      name: "authMagicLink",
    },
    {
      // Unrecognized path automatically matches 404
      path: "/:catchAll(.*)",
      redirect: "/portal/dashboard",
    },
  ],
});

router.beforeEach(async (to) => {
  const authStore = useAuthStore();

  // check for Token
  if (to.name === "authMagicLink") {
    authStore.$reset();
    authStore.getSessionToken(to.query.token);
  }

  var openRoutes = ["home", "login"];
  var waitingRoutes = ["agency", "createagency", "agencyexist"];

  // check for Token

  console.log(to.name);
  console.log("AuthToken:" + authStore.authToken);
  console.log("isApproved:" + authStore.isApproved);
  console.log("isAdmin:" + authStore.isAdmin);
  console.log("AccountExists:" + authStore.accountExists);
  console.log("magicLinkSent:" + authStore.magicLinkSent);
  console.log("emailLogin:" + authStore.emailLogin);
  console.log(authStore.user);

  // User has not login Yet
  if (authStore.authToken === null && !openRoutes.includes(to.name)) {
    return { name: "home" };
  }

  // User has clicked on magic link but not invited
  if (
    authStore.authToken !== null &&
    !authStore.accountExists &&
    !waitingRoutes.includes(to.name)
  ) {
    return { name: "agency" };
  }
});

export default router;

// https://stytch.com/v1/magic_links/redirect?public_token=public-token-live-1d293885-12d5-4a82-bcf9-97811cc52736&stytch_token_type=magic_links&token=vF5t0DE5nzJG8k3gZfs59RyCSC-8Lvzp_skbn9BAWYsC
