
/**
 * Purpose: Defines the public routes available in the current UI-only IkonKutz iteration.
 * Why: The customer website exposes the existing pages and a temporary Supabase connection test.
 * Inputs/Props: No runtime input.
 * Output/Returns: The configured React Router browser router.
 */

import { createBrowserRouter } from "react-router-dom";
import { AppLayout } from "@/shared/AppLayout";
import { HomePage } from "@/pages/HomePage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { RouteErrorPage } from "@/pages/RouteErrorPage";
import { ADMIN_BASE } from "@/config/admin";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: "services",
        lazy: async () => ({ Component: (await import("@/pages/ServicesPage")).ServicesPage }),
      },
      {
        path: "book",
        lazy: async () => ({ Component: (await import("@/pages/BookingPage")).BookingPage }),
      },
      {
        path: "manage",
        lazy: async () => ({ Component: (await import("@/pages/ManageBookingPage")).ManageBookingPage }),
      },
      {
        path: `${ADMIN_BASE}/schedule`,
        lazy: async () => ({ Component: (await import("@/pages/AdminSchedulePage")).AdminSchedulePage }),
      },
      {
        path: `${ADMIN_BASE}/services`,
        lazy: async () => ({ Component: (await import("@/pages/AdminServicesPage")).AdminServicesPage }),
      },
      {
        path: "privacy",
        lazy: async () => ({ Component: (await import("@/pages/PrivacyPage")).PrivacyPage }),
      },
      {
        path: ADMIN_BASE,
        lazy: async () => ({ Component: (await import("@/pages/AdminBookingsPage")).AdminBookingsPage }),
      },
      {
        path: `${ADMIN_BASE}/money`,
        lazy: async () => ({ Component: (await import("@/pages/AdminMoneyPage")).AdminMoneyPage }),
      },
      {
        path: `${ADMIN_BASE}/customers`,
        lazy: async () => ({ Component: (await import("@/pages/AdminCustomersPage")).AdminCustomersPage }),
      },
      {
        path: `${ADMIN_BASE}/members`,
        lazy: async () => ({ Component: (await import("@/pages/AdminMembersPage")).AdminMembersPage }),
      },
      {
        path: `${ADMIN_BASE}/gallery`,
        lazy: async () => ({ Component: (await import("@/pages/AdminGalleryPage")).AdminGalleryPage }),
      },
      {
        path: `${ADMIN_BASE}/profile`,
        lazy: async () => ({
          Component: (await import("@/pages/BarberProfileSettingsPage")).BarberProfileSettingsPage,
        }),
      },
      {
        path: `${ADMIN_BASE}/account`,
        lazy: async () => ({ Component: (await import("@/pages/AdminAccountPage")).AdminAccountPage }),
      },
      {
        path: `${ADMIN_BASE}/admins`,
        lazy: async () => ({ Component: (await import("@/pages/AdminAdminsPage")).AdminAdminsPage }),
      },
      {
        path: `${ADMIN_BASE}/reset-password`,
        lazy: async () => ({
          Component: (await import("@/pages/AdminResetPasswordPage")).AdminResetPasswordPage,
        }),
      },

      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
