import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/authStore";
import { useSessionStore } from "@/stores/sessionStore";

// Open Views
import LoginView from "@/views/Login.vue";
import LoginViewInsuredUsers from  "@/views/LoginInsured.vue"
import PendingView from "@/views/Pending/index.vue";
import AgencyCreateView from "@/views/Pending/AgencyCreate.vue";

// Dashboard view
import DashboardView from "@/views/Portal/Dashboard.vue";

// Insured Dashboard view
import InsuredDashboardView from "@/views/Portal/InsuredDashboard.vue";

// Payments views
import PaymentRequestDetailsView from "@/views/Portal/PaymentRequests/Details.vue";
import PaymentsCreateView from "@/views/Portal/Payments/Create.vue";
import AllPayments from "@/views/Portal/Payments/index.vue";

// Payment Dashboard view
import PaymentDashboardView from "@/views/Portal/PaymentDashboard.vue";

// Applications views
import ApplicationsView from "@/views/Portal/Applications/index.vue";
import ApplicationCreateView from "@/views/Portal/Applications/Create.vue";
import ApplicationDetailsView from "@/views/Portal/Applications/Details.vue";
import ApplicationEditView from "@/views/Portal/Applications/Edit.vue";

// Endorsements views
import EndorsementCreateView from "@/views/Portal/Endorsements/Create.vue";
import AllLedgers from "@/views/Portal/Ledgers/index.vue";

// Users views
import UsersView from "@/views/Portal/Users/index.vue";

// laoders
import MainLoading from "@/components/Loaders/MainLoading.vue";
import Payments from "../views/Portal/Payments.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: DashboardView,
    },
    {
      path: "/login",
      name: "login",
      component: LoginView,
    },
    {
      path: "/login/insured",
      name: "loginInsured",
      component: LoginViewInsuredUsers,
    },
    {
      path: "/login/partner/:partner",
      name: "loginPartner",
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

    // Dashboard view
    {
      path: "/portal/dashboard",
      name: "dashboard",
      component: DashboardView,
    },

    // Applications views
    {
      path: "/portal/applications/",
      name: "applicationsall",
      component: ApplicationsView,
    },
    {
      path: "/portal/applications/create",
      name: "applicationcreate",
      component: ApplicationCreateView,
    },
    {
      path: "/portal/applications/details/:uid",
      name: "applicationdetails",
      component: ApplicationDetailsView,
    },
    {
      path: "/portal/applications/edit/:uid",
      name: "applicationedit",
      component: ApplicationEditView,
    },

    // Endorsements views
    {
      path: "/portal/applications/endorsement/create/:uid",
      name: "endorsementcreate",
      component: EndorsementCreateView,
    },

    // Payments
    {
      path: "/portal/payments/create",
      name: "makePayment",
      component: PaymentsCreateView,
    },
    {
      path: "/portal/payments",
      name: "paymentsall",
      component: AllPayments,
    },
    {
      path: "/portal/payments/details/:uid",
      name: "paymentrequestdetails",
      component: PaymentRequestDetailsView,
    },

    // Payment Dashboard
    {
      path: "/payments/dashboard/:uid",
      name: "paymentDashboard",
      component: PaymentDashboardView,
    },

    // Insured Dashboard
    {
      path: "/insured/dashboard/:uid",
      name: "insuredDashboard",
      component: InsuredDashboardView,
    },

    // Users views
    {
      path: "/portal/users/",
      name: "usersall",
      component: UsersView,
      meta: { agencyAdmin: true },
    },
    {
      path: "/portal/ledgers/",
      name: "ledgersall",
      component: AllLedgers,
      meta: { agencyAdmin: true },
    },
    {
      // Catch Magic Link Auth redirect
      path: "/auth/magiclink",
      name: "authMagicLink",
      component: MainLoading,
    },

    // Unrecognized path automatically redirect to Applications
    { path: "/:pathMatch(.*)*", component: ApplicationsView },
  ],
});

router.beforeEach(async (to) => {
  const authStore = useAuthStore();
  const sessionStore = useSessionStore();

  // check for Token
  if (to.name === "authMagicLink") {
    authStore.$reset();
    sessionStore.$reset();
    sessionStore.getSessionToken(to.query.token, to.query.stytch_token_type);
  }

  // Check user auth data
  if (sessionStore.authToken && authStore.authToken === null) {
    authStore.authIsLoading = true;
    await authStore.checkSessionAuth();
    authStore.authIsLoading = false;
  }

  // Open routes
  var openRoutes = ["login","loginInsured", "authMagicLink", "loginPartner", "payments", "paymentDashboard"];
  var waitingRoutes = ["pending", "agencycreate"];

  // check if has referral "partner" and store it
  if (to.path.includes("partner/")) {
    sessionStorage.setItem(
      "referral",
      to.path.split("partner/")[1].split("/")[0]
    );
  }

  // User hasn't login nor click magic link
  if (authStore.authToken === null && !openRoutes.includes(to.name)) {
    // If user does not have referral, redirect to login
    if (sessionStorage.getItem("referral") === null) {
      return { name: "login" };
    }
    // If user has referral, redirect to login with partner
    return {
      name: "loginPartner",
      params: { partner: sessionStorage.getItem("referral") },
    };
  }

  if (
    authStore.authToken !== null &&
    !authStore.isApproved &&
    authStore.isInsured &&
    !waitingRoutes.includes(to.name) 
  ) {
    //return { name: "insuredDashboard" };

    return { name: 'insuredDashboard',
      params: { uid: "app_2oFZsFkXRVXQ6v0KA0pZ73PIo9N" } }
  }

  // User has clicked on magic link and is pending
  // or if not yet approved
  if (
    authStore.authToken !== null &&
    !authStore.isApproved &&
    !authStore.isInsured &&
    !waitingRoutes.includes(to.name) 
  ) {
    return { name: "pending" };
  }
   // Prevent infinite redirect for insured users
   if (authStore.authToken !== null && !authStore.isApproved && authStore.isInsured) {
    if (to.name === "insuredashboard" && to.params.uid === "app_2oFZsFkXRVXQ6v0KA0pZ73PIo9N") return;
    return { name: "insuredashboard", params: { uid: "app_2oFZsFkXRVXQ6v0KA0pZ73PIo9N" } };
  }

  // user is in pending and is approved
  if (
    authStore.authToken !== null &&
    authStore.isApproved &&
    waitingRoutes.includes(to.name)
  ) {
    return { name: "dashboard" };
  }

  // Check if path requires admin
  if (to.matched.some((record) => record.meta.agencyAdmin)) {
    if (authStore.userRole !== "AGENCY_ADMIN") {
      return { name: "home" };
    }
  }

});

export default router;
