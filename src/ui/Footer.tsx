/**
 * Purpose: Renders the business details and contact area at the bottom of public pages.
 * Why: Customers should be able to find the barber's hours, location, WhatsApp, and Instagram without searching the page.
 * Inputs/Props: No props; reads the shared demo profile and social-link placeholders.
 * Output/Returns: A navy footer with contact details and setup placeholders for the real social profiles.
 */

import { Clock3, Instagram, MapPin, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { BARBER_PROFILE, BARBER_SOCIAL_LINKS } from "@/data/demoData";

/**
 * Purpose: Displays the shared footer used by the public customer pages.
 * Why: Repeating the same contact area gives customers a predictable place to find practical business information.
 * Inputs/Props: No props.
 * Output/Returns: Footer markup containing opening hours, location, and social contact methods.
 */
export function Footer() {
  // Uses the current calendar year so the copyright line does not need manual edits each January.
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand-block">
          <Link className="footer-brand" to="/" aria-label="IkonKutz">
            <span className="footer-brand-mark" aria-hidden="true">IK</span>
            <span>IkonKutz</span>
          </Link>
          <p>Good cuts, made simple. Book directly with your local barber.</p>
        </div>

        <div className="footer-detail">
          <span className="footer-label">Find us</span>
          <p><MapPin size={17} strokeWidth={1.8} /> {BARBER_PROFILE.location}</p>
        </div>

        <div className="footer-detail">
          <span className="footer-label">Opening hours</span>
          <p><Clock3 size={17} strokeWidth={1.8} /> {BARBER_PROFILE.hours}</p>
        </div>

        <div className="footer-detail footer-socials">
          <span className="footer-label">Get in touch</span>
          {/* The real barber URLs are intentionally blank until the owner supplies the correct contact details. */}
          {BARBER_SOCIAL_LINKS.whatsapp ? (
            <a href={BARBER_SOCIAL_LINKS.whatsapp} target="_blank" rel="noreferrer">
              <MessageCircle size={17} strokeWidth={1.8} /> WhatsApp
            </a>
          ) : (
            <span className="footer-contact-placeholder"><MessageCircle size={17} strokeWidth={1.8} /> WhatsApp <small>Link to add</small></span>
          )}
          {/* This branch becomes a working Instagram link as soon as its real profile URL is entered in demoData.ts. */}
          {BARBER_SOCIAL_LINKS.instagram ? (
            <a href={BARBER_SOCIAL_LINKS.instagram} target="_blank" rel="noreferrer">
              <Instagram size={17} strokeWidth={1.8} /> Instagram
            </a>
          ) : (
            <span className="footer-contact-placeholder"><Instagram size={17} strokeWidth={1.8} /> Instagram <small>Link to add</small></span>
          )}
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {currentYear} IkonKutz. All rights reserved.</span>
        <span>One barber. One booking at a time.</span>
      </div>
    </footer>
  );
}
