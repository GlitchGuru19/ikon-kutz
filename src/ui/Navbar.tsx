/**
 * Purpose: Renders the public IkonKutz navigation and the primary booking action.
 * Why: Customers arriving from WhatsApp or Instagram need a familiar way to reach services or start booking immediately.
 * Inputs/Props: No props; the component reads the current route from React Router.
 * Output/Returns: A responsive header with the IkonKutz wordmark, navigation links, and a Book Now link.
 */

import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { getWhatsAppUrl } from "@/config/barber";
import { useBarberProfile } from "@/shared/BarberProfileProvider";
import { TikTokIcon } from "@/ui/TikTokIcon";
import { useAdminSession } from "@/shared/useAdminSession";
import { adminPath } from "@/config/admin";

/**
 * Purpose: Displays the sticky mobile-first navigation for the public booking website.
 * Why: The booking action should stay easy to find while customers browse on a phone.
 * Inputs/Props: No props.
 * Output/Returns: Header markup with a collapsible mobile navigation menu.
 */
export function Navbar() {
  // Stores whether the narrow-screen navigation is expanded; tapping the menu button switches this value.
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { profile } = useBarberProfile();
  const { isAdmin } = useAdminSession();
  const whatsappUrl = getWhatsAppUrl(profile.whatsapp_phone);

  // Closes the mobile menu after route navigation so a customer never lands on a new page behind an open menu.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  /**
   * Purpose: Toggles the mobile navigation between open and closed states.
   * Why: A single compact control keeps the header from taking up the full phone width.
   * Inputs/Props: No arguments; it reads the current menu state.
   * Output/Returns: No value; updates the menuOpen state.
   */
  function handleMenuToggle(): void {
    setMenuOpen((isCurrentlyOpen) => !isCurrentlyOpen);
  }

  /**
   * Purpose: Closes the mobile navigation after a customer chooses one of its links.
   * Why: The menu should disappear once the customer has moved to the selected destination.
   * Inputs/Props: No arguments.
   * Output/Returns: No value; sets menuOpen to false.
   */
  function handleMenuClose(): void {
    setMenuOpen(false);
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand-lockup" to="/" onClick={handleMenuClose} aria-label="IkonKutz home">
          <span className="brand-mark" aria-hidden="true">IK</span>
          <span className="brand-copy">
            <strong>IkonKutz</strong>
            <small>ONE BARBER. BOOK DIRECT.</small>
          </span>
        </Link>

        <button
          className="mobile-menu-toggle"
          type="button"
          onClick={handleMenuToggle}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
        >
          {/* The icon changes with the menu state so the control always describes the next available action. */}
          {menuOpen ? <X size={21} strokeWidth={1.8} /> : <Menu size={21} strokeWidth={1.8} />}
        </button>

        <nav
          className={`primary-navigation${menuOpen ? " is-open" : ""}`}
          id="primary-navigation"
          aria-label="Main navigation"
        >
          <NavLink to="/" end onClick={handleMenuClose}>
            Home
          </NavLink>
          <NavLink to="/services" onClick={handleMenuClose}>
            Services
          </NavLink>
          <a href="/#about" onClick={handleMenuClose}>
            About
          </a>
          {isAdmin ? (
            <NavLink to={adminPath()} onClick={handleMenuClose}>
              Admin
            </NavLink>
          ) : null}
          {whatsappUrl ? (
            <a href={whatsappUrl} target="_blank" rel="noreferrer" onClick={handleMenuClose}>
              WhatsApp
            </a>
          ) : null}
          {profile.tiktok_url ? (
            <a className="nav-social-link" href={profile.tiktok_url} target="_blank" rel="noreferrer" aria-label="IkonKutz on TikTok">
              <TikTokIcon /> TikTok
            </a>
          ) : null}
        </nav>

        <Link className="button button-primary header-book-button" to="/book" onClick={handleMenuClose}>
          Book now <ArrowUpRight size={17} strokeWidth={1.9} />
        </Link>
      </div>
    </header>
  );
}
