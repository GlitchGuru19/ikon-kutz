/**
 * Purpose: Provides a dedicated page containing the complete IkonKutz service menu.
 * Why: Customers who want to compare every service can browse the full menu before choosing a time.
 * Inputs/Props: No props; the service items come from the local demo data module.
 * Output/Returns: A complete services page with sample prices and direct booking links.
 */

import { useEffect } from "react";
import { ServicesSection } from "@/ui/ServicesSection";
import { usePageMeta } from "@/lib/usePageMeta";

/**
 * Purpose: Renders the full list of services available in the current UI prototype.
 * Why: A dedicated route makes it easy to reach all service options from the header or homepage.
 * Inputs/Props: No props.
 * Output/Returns: The shared ServicesSection in full-menu mode.
 */
export function ServicesPage() {
  usePageMeta(
    "Services and prices | IkonKutz",
    "See IkonKutz haircuts and grooming services with prices and durations, then book online.",
  );

  return (
    <main className="page-main services-page">
      <ServicesSection
        title="Find your next cut"
        description="Choose the service you need. Your selection will already be waiting when you open the booking form."
      />
    </main>
  );
}
