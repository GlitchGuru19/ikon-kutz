/**
 * Purpose: Plain-language privacy policy.
 * Why: The site collects customers' names and phone numbers, so visitors should be told
 * what is collected, why, who sees it and how to ask for it to be removed.
 * NOTE: Written in plain language for a small local business. Please review it and
 * adjust it if the business practices change.
 */

import { Link } from "react-router-dom";
import { Ban, Eye, Lock, UserRound } from "lucide-react";

import { BARBER_IDENTITY } from "@/config/barber";
import { usePageMeta } from "@/lib/usePageMeta";
import { useBarberProfile } from "@/shared/BarberProfileProvider";

const SECTIONS: { title: string; body: string }[] = [
  {
    title: "What we collect",
    body: "When you book, we collect your name, your phone number, and the service, date and time you chose. We do not ask for your email, address or card details. If you join a monthly plan, the barber also keeps a record of your plan and when you paid for it. The website itself never takes payments.",
  },
  {
    title: "Why we collect it",
    body: "Only to manage your appointment: to reserve your time, to identify your booking, and so the barber can contact you about it.",
  },
  {
    title: "Who can see it",
    body: "Only the barber, through a private login. Other customers cannot see your details. We do not sell your information or share it for advertising.",
  },
  {
    title: "Where it is stored",
    body: "Your booking is stored securely with our database provider, Supabase. Access is restricted so that only the barber can read bookings.",
  },
  {
    title: "How long we keep it",
    body: "We keep booking records for as long as they are needed to run the business, then delete them.",
  },
  {
    title: "Photos of our work",
    body: "Photos in our gallery are shown only with the customer's permission, and can be removed on request.",
  },
  {
    title: "Visitor statistics",
    body: "We use PostHog, a privacy-friendly analytics service, to count visits and see where people drop out of the booking steps, so we can make booking easier. It records which pages are opened and which booking steps are reached. It never receives your name or phone number, does not record your screen or what you type, and is switched off for the barber. It stores a random ID on your device, not an advertising profile. If your browser sends a Do Not Track signal, we respect it.",
  },
  {
    title: "Error reports",
    body: "If the website crashes, a short technical report (what broke, your browser type and the page) is sent to Sentry so we can fix it. It does not include your name, phone number or what you typed, and it does not record your screen.",
  },
  {
    title: "Advertising",
    body: "We do not use advertising cookies and we do not share your information with advertisers.",
  },
];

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
        <header className="legal-hero">
          <span className="section-kicker">PRIVACY</span>
          <h1>Your details, handled with care.</h1>
          <p className="legal-lead">
            We keep this simple: we only ask for what we need to look after your appointment.
          </p>
          <p className="admin-muted">Last updated: 23 December 2026</p>
        </header>

        <section className="legal-glance" aria-label="The short version">
          <div>
            <UserRound size={20} strokeWidth={1.8} aria-hidden="true" />
            <strong>Just two details</strong>
            <span>Your name and phone number.</span>
          </div>
          <div>
            <Lock size={20} strokeWidth={1.8} aria-hidden="true" />
            <strong>Private</strong>
            <span>Only the barber can see bookings.</span>
          </div>
          <div>
            <Ban size={20} strokeWidth={1.8} aria-hidden="true" />
            <strong>Never sold</strong>
            <span>No ads and no sharing for marketing.</span>
          </div>
          <div>
            <Eye size={20} strokeWidth={1.8} aria-hidden="true" />
            <strong>You are in control</strong>
            <span>Ask us to fix or delete your details any time.</span>
          </div>
        </section>

        <ol className="legal-sections">
          {SECTIONS.map((section) => (
            <li key={section.title}>
              <h2>{section.title}</h2>
              <p>{section.body}</p>
            </li>
          ))}

          <li>
            <h2>Your choices</h2>
            <p>
              You can ask us to correct or delete your details at any time. Message or call{" "}
              <a href={`tel:${contact.replace(/\s/g, "")}`}>{contact}</a> and give your booking
              reference. You can also <Link to="/manage">cancel a booking online</Link>.
            </p>
          </li>
        </ol>
      </div>
    </main>
  );
}
