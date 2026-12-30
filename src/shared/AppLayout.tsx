/**
 * Purpose: Wraps every public customer page with the shared header and footer.
 * Why: Customers should find the same navigation and business details regardless of which public route they open.
 * Inputs/Props: No props; React Router supplies the active route through Outlet.
 * Output/Returns: The shared public site shell with the selected page rendered in its main region.
 */

import { LazyMotion, domAnimation } from "motion/react";
import { Outlet } from "react-router-dom";
import { Footer } from "@/ui/Footer";
import { InstallCard } from "@/ui/InstallCard";
import { Navbar } from "@/ui/Navbar";
import { StickyBookCta } from "@/ui/StickyBookCta";
import { BarberProfileProvider } from "@/shared/BarberProfileProvider";
import { AnalyticsTracker } from "@/shared/AnalyticsTracker";

/**
 * Purpose: Provides the global layout used by the homepage, services page, and booking flow.
 * Why: Centralizing the chrome avoids repeating the same header and footer on each route.
 * Inputs/Props: No props.
 * Output/Returns: A site wrapper containing Navbar, the routed page outlet, and Footer.
 */
export function AppLayout() {
  return (
    <LazyMotion features={domAnimation} strict>
    <BarberProfileProvider>
      <div className="site-shell">
        <AnalyticsTracker />
        <Navbar />
        <div className="site-page-content">
          <Outlet />
        </div>
        <InstallCard />
        <Footer />
        <StickyBookCta />
      </div>
    </BarberProfileProvider>
    </LazyMotion>
  );
}
