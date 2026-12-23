
/**
 * Purpose: Defines the public routes available in the current UI-only IkonKutz iteration.
 * Why: The customer website exposes the existing pages and a temporary Supabase connection test.
 * Inputs/Props: No runtime input.
 * Output/Returns: The configured React Router browser router.
 */

import { createBrowserRouter } from "react-router-dom";
import { AppLayout } from "@/shared/AppLayout";
import { BookingPage } from "@/pages/BookingPage";
import { HomePage } from "@/pages/HomePage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { ServicesPage } from "@/pages/ServicesPage";
import SupabaseTestPage from "@/pages/SupabaseTestPage";
import { BarberProfileSettingsPage } from "@/pages/BarberProfileSettingsPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "services", element: <ServicesPage /> },
      { path: "book", element: <BookingPage /> },
      { path: "admin/profile", element: <BarberProfileSettingsPage /> },

      // Temporary route used to verify Supabase database access.
      { path: "supabase-test", element: <SupabaseTestPage /> },

      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
