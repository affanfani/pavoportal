import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/authStore";
import { useSessionStore } from "@/stores/sessionStore";
import LoginView from "@/views/Login.vue";
import PendingView from "@/views/Pending/index.vue";
import AgencyCreateView from "@/views/Pending/AgencyCreate.vue";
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
  const sessionStore = useSessionStore();

  console.log("autyToken: " + authStore.authToken);
  console.log("autyToken: " + authStore.isApproved);
  console.log("autyToken: " + authStore.isAdmin);
  console.log("autyToken: " + authStore.accountExists);
  console.log("authTokenSession: " + sessionStore.authToken);

  // check for Token
  if (to.name === "authMagicLink") {
    authStore.$reset();
    sessionStore.$reset();
    sessionStore.getSessionToken(to.query.token);
  }

  if (sessionStore.authToken && authStore.authToken === null) {
    await authStore.checkSessionAuth();
  }

  // Open routes
  var openRoutes = ["home", "login", "authMagicLink"];
  var waitingRoutes = ["pending", "agencycreate"];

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
