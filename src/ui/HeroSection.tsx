/**
 * Purpose: Presents the barber, the core value proposition, and the first booking action.
 * Why: A visitor arriving from a social link should understand the service and trust the next step within the first screen.
 * Inputs/Props: No props; profile details are read from the shared local demo data.
 * Output/Returns: A mobile-first hero with booking links, practical business details, and a marked photo placeholder.
 */

import { track } from "@/lib/analytics";
import { motion } from "motion/react";
import { ArrowRight, ArrowUpRight, Clock3, MapPin, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { BARBER_IDENTITY, getWhatsAppUrl } from "@/config/barber";
import { useBarberProfile } from "@/shared/BarberProfileProvider";
import { TikTokIcon } from "@/ui/TikTokIcon";

/**
 * Purpose: Displays the first section a customer sees on the IkonKutz homepage.
 * Why: Clear service positioning and a visible booking action reduce the time between discovery and booking.
 * Inputs/Props: No props.
 * Output/Returns: Hero section markup with a short headline, primary CTA, profile facts, and photo placeholder.
 */
export function HeroSection() {
  const { profile } = useBarberProfile();
  const whatsappUrl = getWhatsAppUrl(profile.whatsapp_phone);

  return (
    <motion.section
      className="hero-section"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="container hero-layout">
        <div className="hero-copy">
          <span className="hero-overline">Independent barber · Direct booking</span>
          <h1>Good cuts.<br /><em>On your time.</em></h1>
          <p className="hero-description">
            Book your next cut with IkonKutz. Choose the service, pick a time that works, and leave the rest simple.
          </p>

          <div className="hero-actions">
            <Link className="button button-primary hero-primary-button" to="/book">
              Book an appointment <ArrowUpRight size={18} strokeWidth={1.9} />
            </Link>
            <Link className="text-link" to="/services">
              Explore services <ArrowRight size={17} strokeWidth={1.9} />
            </Link>
            {whatsappUrl ? (
              <a className="text-link" href={whatsappUrl} target="_blank" rel="noreferrer" onClick={() => track("contact_clicked", { kind: "whatsapp" })}>Message on WhatsApp</a>
            ) : null}
            {profile.tiktok_url ? (
              <a className="hero-social-link" href={profile.tiktok_url} target="_blank" rel="noreferrer" aria-label="IkonKutz on TikTok">
                <TikTokIcon size={20} />
              </a>
            ) : null}
          </div>

          <div className="hero-facts" aria-label="Barber information">
            <div className="hero-fact">
              <MapPin size={17} strokeWidth={1.8} aria-hidden="true" />
              <span><strong>{BARBER_IDENTITY.location}</strong><small>Location</small></span>
            </div>
            {profile.rating !== null ? (
              <div className="hero-fact">
                <Star size={17} strokeWidth={1.8} aria-hidden="true" />
                <span><strong>{profile.rating} / 5</strong><small>Rating</small></span>
              </div>
            ) : null}
            {profile.opening_hours_text ? (
              <div className="hero-fact">
                <Clock3 size={17} strokeWidth={1.8} aria-hidden="true" />
                <span><strong>{profile.opening_hours_text}</strong><small>Opening hours</small></span>
              </div>
            ) : null}
          </div>
        </div>

        <div className="hero-photo-panel" role="img" aria-label="Placeholder for a real IkonKutz barber or barbershop photograph">
          <div className="hero-photo-placeholder">
            <div className="photo-placeholder-mark" aria-hidden="true">IK</div>
            <span className="photo-placeholder-label">Barbershop photograph</span>
            <p>Add a real shop portrait or finished cut here.</p>
          </div>
          <div className="hero-photo-caption">
            <span>IKONKUTZ</span>
            <strong>A clean finish, every time.</strong>
          </div>
          <span className="photo-placeholder-note">PHOTO PLACEHOLDER</span>
        </div>
      </div>
    </motion.section>
  );
}
