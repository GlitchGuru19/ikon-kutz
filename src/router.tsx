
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

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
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
        path: "privacy",
        lazy: async () => ({ Component: (await import("@/pages/PrivacyPage")).PrivacyPage }),
      },
      {
        path: "admin",
        lazy: async () => ({ Component: (await import("@/pages/AdminBookingsPage")).AdminBookingsPage }),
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
