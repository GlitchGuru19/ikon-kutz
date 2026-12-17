/**
 * MobilePaymentsPage
 * Displays a "Coming Soon" message for mobile payment functionality.
 * Allows users to understand that mobile payment integration will be available in the future.
 */

import { SectionHeader } from "@/ui/SectionHeader";

export function MobilePaymentsPage() {
  return (
    <section className="container narrow-section">
      <div className="card centered-message">
        <span className="eyebrow">Coming Soon</span>
        <h2>Mobile Payments</h2>
        <p>
          We're working on bringing mobile payment options to IkonKutz. This feature will allow
          you to pay for your appointments directly from your phone, making the booking process even
          smoother and more convenient.
        </p>
        <p className="coming-soon-subtitle">Stay tuned for updates!</p>
      </div>
    </section>
  );
}
