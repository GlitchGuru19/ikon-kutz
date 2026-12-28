/**
 * Purpose: Renders the business details and contact area at the bottom of public pages.
 * Why: Customers should be able to find the barber's hours, location, WhatsApp, and Instagram without searching the page.
 * Inputs/Props: No props; reads the shared demo profile and social-link placeholders.
 * Output/Returns: A navy footer with contact details and setup placeholders for the real social profiles.
 */

import { track } from "@/lib/analytics";
import { Clock3, Instagram, MapPin, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { BARBER_IDENTITY, getWhatsAppUrl } from "@/config/barber";
import { useBarberProfile } from "@/shared/BarberProfileProvider";
import { TikTokIcon } from "@/ui/TikTokIcon";

/**
 * Purpose: Displays the shared footer used by the public customer pages.
 * Why: Repeating the same contact area gives customers a predictable place to find practical business information.
 * Inputs/Props: No props.
 * Output/Returns: Footer markup containing opening hours, location, and social contact methods.
 */
export function Footer() {
  const { profile } = useBarberProfile();
  const whatsappUrl = getWhatsAppUrl(profile.whatsapp_phone);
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
          <p><MapPin size={17} strokeWidth={1.8} /> {BARBER_IDENTITY.location}</p>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${BARBER_IDENTITY.location}, Zambia`)}`}
            target="_blank"
            rel="noreferrer"
            onClick={() => track("contact_clicked", { kind: "directions" })}
          >
            Get directions
          </a>
        </div>

        {profile.opening_hours_text ? (
          <div className="footer-detail">
            <span className="footer-label">Opening hours</span>
            <p><Clock3 size={17} strokeWidth={1.8} /> {profile.opening_hours_text}</p>
          </div>
        ) : null}

        <div className="footer-detail footer-socials">
          <span className="footer-label">Get in touch</span>
          {whatsappUrl ? (
            <a href={whatsappUrl} target="_blank" rel="noreferrer" onClick={() => track("contact_clicked", { kind: "whatsapp" })}>
              <MessageCircle size={17} strokeWidth={1.8} /> WhatsApp
            </a>
          ) : null}
          {profile.instagram_url ? (
            <a href={profile.instagram_url} target="_blank" rel="noreferrer">
              <Instagram size={17} strokeWidth={1.8} /> Instagram
            </a>
          ) : null}
          {profile.tiktok_url ? (
            <a href={profile.tiktok_url} target="_blank" rel="noreferrer" aria-label="IkonKutz on TikTok">
              <TikTokIcon size={17} /> TikTok
            </a>
          ) : null}
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {currentYear} IkonKutz. All rights reserved.</span>
        <span className="footer-links">
          <Link to="/manage">Cancel a booking</Link>
          <Link to="/privacy">Privacy policy</Link>
        </span>
      </div>
    </footer>
  );
}
