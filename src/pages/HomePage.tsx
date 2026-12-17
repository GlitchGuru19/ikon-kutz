/**
 * Purpose: Composes the public homepage for the single-barber IkonKutz booking website.
 * Why: Social visitors need a quick introduction, a visible service menu, and confidence before they start booking.
 * Inputs/Props: No props; the page is assembled from shared local UI components and sample profile data.
 * Output/Returns: The hero, service preview, and about section in one responsive page.
 */

import { useEffect } from "react";
import { AboutSection } from "@/ui/AboutSection";
import { HeroSection } from "@/ui/HeroSection";
import { ServicesSection } from "@/ui/ServicesSection";

/**
 * Purpose: Renders the customer-facing IkonKutz homepage.
 * Why: This is the landing point for customers arriving from a WhatsApp or Instagram link.
 * Inputs/Props: No props.
 * Output/Returns: Homepage sections ordered from introduction to services to barber context.
 */
export function HomePage() {
  // Updates the browser tab title so a customer can identify the barber's page in their open tabs.
  useEffect(() => {
    document.title = "IkonKutz | Book your next cut";
  }, []);

  return (
    <>
      <HeroSection />
      <ServicesSection compact />
      <AboutSection />
    </>
  );
}
