/**
 * Purpose: Composes the public homepage for the single-barber IkonKutz booking website.
 * Why: Social visitors need a quick introduction, a visible service menu, and confidence before they start booking.
 * Inputs/Props: No props; the page is assembled from shared local UI components and sample profile data.
 * Output/Returns: The hero, service preview, and about section in one responsive page.
 */

import { AboutSection } from "@/ui/AboutSection";
import { FaqSection } from "@/ui/FaqSection";
import { WorkSection } from "@/ui/WorkSection";
import { HeroSection } from "@/ui/HeroSection";
import { ServicesSection } from "@/ui/ServicesSection";
import { usePageMeta } from "@/lib/usePageMeta";

/**
 * Purpose: Renders the customer-facing IkonKutz homepage.
 * Why: This is the landing point for customers arriving from a WhatsApp or Instagram link.
 * Inputs/Props: No props.
 * Output/Returns: Homepage sections ordered from introduction to services to barber context.
 */
export function HomePage() {
  usePageMeta(
    "IkonKutz | Book your next cut",
    "Book a haircut with IkonKutz in Riverside, Kitwe. Choose a day, pick a service and book directly with your barber.",
  );

  return (
    <>
      <HeroSection />
      <ServicesSection compact />
      <WorkSection />
      <AboutSection />
      <FaqSection />
    </>
  );
}
