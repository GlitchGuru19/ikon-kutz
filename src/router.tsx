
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
        path: "admin/schedule",
        lazy: async () => ({ Component: (await import("@/pages/AdminSchedulePage")).AdminSchedulePage }),
      },
      {
        path: "admin/services",
        lazy: async () => ({ Component: (await import("@/pages/AdminServicesPage")).AdminServicesPage }),
      },
      {
        path: "privacy",
        lazy: async () => ({ Component: (await import("@/pages/PrivacyPage")).PrivacyPage }),
      },
      {
        path: "admin",
        lazy: async () => ({ Component: (await import("@/pages/AdminBookingsPage")).AdminBookingsPage }),
      },
      {
        path: "admin/money",
        lazy: async () => ({ Component: (await import("@/pages/AdminMoneyPage")).AdminMoneyPage }),
      },
      {
        path: "admin/members",
        lazy: async () => ({ Component: (await import("@/pages/AdminMembersPage")).AdminMembersPage }),
      },
      {
        path: "admin/gallery",
        lazy: async () => ({ Component: (await import("@/pages/AdminGalleryPage")).AdminGalleryPage }),
      },
      {
        path: "admin/profile",
        lazy: async () => ({
          Component: (await import("@/pages/BarberProfileSettingsPage")).BarberProfileSettingsPage,
        }),
      },

      // Temporary route used to verify Supabase database access.
      {
        path: "supabase-test",
        lazy: async () => ({ Component: (await import("@/pages/SupabaseTestPage")).default }),
      },

      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
