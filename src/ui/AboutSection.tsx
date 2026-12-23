/**
 * Purpose: Introduces the personal, one-barber nature of IkonKutz and shows example experience metrics.
 * Why: Customers should understand that they are booking directly with one barber rather than browsing a marketplace.
 * Inputs/Props: No props; the illustrative profile figures come from demoData.ts.
 * Output/Returns: An about section with concise brand copy and two clearly labelled sample statistics.
 */

import { motion } from "motion/react";
import { Scissors, UserRound } from "lucide-react";
import { useBarberProfile } from "@/shared/BarberProfileProvider";

/**
 * Purpose: Displays the short barber introduction and the reason to book directly.
 * Why: A personal explanation creates context without using invented testimonials or unverified customer claims.
 * Inputs/Props: No props.
 * Output/Returns: A two-column section containing the about message and sample experience metrics.
 */
export function AboutSection() {
  const { profile } = useBarberProfile();

  return (
    <motion.section
      className="about-section"
      id="about"
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="container about-layout">
        <div className="about-copy">
          <span className="section-kicker">A PERSONAL SERVICE</span>
          <h2>One barber.<br /><em>Attention to detail.</em></h2>
          <p>
            IkonKutz keeps things personal. You know who you are booking with, what the service includes, and when to arrive.
            No browsing through a list of barbers. Just a straightforward way to book your next cut.
          </p>
        </div>

        {profile.years_experience !== null || profile.cuts_completed !== null ? (
          <div className="about-stats" aria-label="Barber experience">
            {profile.years_experience !== null ? (
              <div className="about-stat">
                <UserRound size={20} strokeWidth={1.7} aria-hidden="true" />
                <div>
                  <strong>{profile.years_experience}</strong>
                  <span>{profile.years_experience === 1 ? "Year" : "Years"} of experience</span>
                </div>
              </div>
            ) : null}
            {profile.cuts_completed !== null ? (
              <div className="about-stat">
                <Scissors size={20} strokeWidth={1.7} aria-hidden="true" />
                <div><strong>{profile.cuts_completed.toLocaleString()}</strong><span>Cuts completed</span></div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </motion.section>
  );
}
