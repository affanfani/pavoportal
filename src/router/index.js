import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/authStore";
import LoginView from "@/views/Login.vue";
import PendingView from "@/views/Pending/index.vue";
import AgencyCreateView from "@/views/Pending/NewAgency.vue";
import ApplicationCreateView from "@/views/Portal/Applications/Create.vue";
import DashboardView from "@/views/Portal/Dashboard.vue";

import LoadingPavo from "@/components/PavoLoading.vue";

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
      path: "/pending",
      name: "pending",
      component: PendingView,
    },
    {
      path: "/pending/new-agency",
      name: "agencycreate",
      component: AgencyCreateView,
    },
    {
      path: "/portal/aplications/create",
      name: "applicationcreate",
      component: ApplicationCreateView,
    },
    {
      path: "/portal/dashboard",
      name: "dashboard",
      component: DashboardView,
    },
    {
      // Catch Magic Link Auth redirect
      path: "/auth/magiclink",
      name: "authMagicLink",
      component: LoadingPavo,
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
    console.log("here");
  }

  var openRoutes = ["home", "login", "authMagicLink"];
  var waitingRoutes = ["pending", "agencycreate"];

  // check for Token

  console.log(to.name);
  console.log("AuthToken:" + authStore.authToken);
  console.log("isApproved:" + authStore.isApproved);
  console.log("isAdmin:" + authStore.isAdmin);
  console.log("AccountExists:" + authStore.accountExists);
  console.log("magicLinkSent:" + authStore.magicLinkSent);
  console.log("emailLogin:" + authStore.emailLogin);
  console.log(authStore.user);

  // User hasn't login nor click magic link
  if (authStore.authToken === null && !openRoutes.includes(to.name)) {
    return { name: "home" };
  }

  // User has clicked on magic link and is pending
  if (
    authStore.authToken !== null &&
    !authStore.accountExists &&
    !waitingRoutes.includes(to.name)
  ) {
    return { name: "pending" };
  }
});

export default router;

// rafa+st1@pavoinsure.com
// https://stytch.com/v1/magic_links/redirect?public_token=public-token-live-1d293885-12d5-4a82-bcf9-97811cc52736&stytch_token_type=magic_links&token=vF5t0DE5nzJG8k3gZfs59RyCSC-8Lvzp_skbn9BAWYsC
