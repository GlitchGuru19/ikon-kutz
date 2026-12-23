/**
 * Purpose: Plain-language privacy policy.
 * Why: The site collects customers' names and phone numbers, so visitors should be told
 * what is collected, why, who sees it and how to ask for it to be removed.
 * NOTE: Written in plain language for a small local business. Please review it and
 * adjust it if the business practices change.
 */

import { BARBER_IDENTITY } from "@/config/barber";
import { usePageMeta } from "@/lib/usePageMeta";
import { useBarberProfile } from "@/shared/BarberProfileProvider";

export function PrivacyPage() {
  usePageMeta(
    "Privacy policy | IkonKutz",
    "How IkonKutz collects, uses and protects the name and phone number you give when booking.",
  );

  const { profile } = useBarberProfile();
  const contact = profile.whatsapp_phone ?? BARBER_IDENTITY.defaultWhatsApp;

  return (
    <main className="page-main legal-page">
      <div className="container legal-container">
        <span className="section-kicker">PRIVACY</span>
        <h1>Privacy policy</h1>
        <p className="admin-muted">Last updated: 23 December 2026</p>

        <h2>What we collect</h2>
        <p>
          When you book, we collect your name, your phone number, and the service,
          date and time you chose. We do not ask for your email, address or payment
          details.
        </p>

        <h2>Why we collect it</h2>
        <p>
          Only to manage your appointment: to reserve your time, to identify your
          booking, and so the barber can contact you about it.
        </p>

        <h2>Who can see it</h2>
        <p>
          Only the barber, through a private login. Other customers cannot see your
          details. We do not sell your information or share it for advertising.
        </p>

        <h2>Where it is stored</h2>
        <p>
          Your booking is stored securely with our database provider, Supabase. Access
          is restricted so that only the barber can read bookings.
        </p>

        <h2>How long we keep it</h2>
        <p>
          We keep booking records for as long as they are needed to run the business,
          then delete them.
        </p>

        <h2>Photos of our work</h2>
        <p>
          Photos in our gallery are shown only with the customer's permission, and
          can be removed on request.
        </p>

        <h2>Your choices</h2>
        <p>
          You can ask us to correct or delete your details at any time. Message or
          call {contact} and give your booking reference.
        </p>

        <h2>Cookies and tracking</h2>
        <p>
          This site does not use advertising cookies or tracking tools. If that
          changes, this page will be updated.
        </p>
      </div>
    </main>
  );
}
