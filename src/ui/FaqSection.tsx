/**
 * Purpose: Answers the five questions customers ask most before booking.
 * Why: Removes doubts (price, timing, cancelling, data) so people finish the booking.
 * Output/Returns: An accessible list of expandable questions with internal links.
 */

import { Link } from "react-router-dom";
import { BARBER_IDENTITY } from "@/config/barber";

export function FaqSection() {
  return (
    <section className="faq-section" aria-labelledby="faq-heading">
      <div className="container faq-container">
        <span className="section-kicker">QUESTIONS</span>
        <h2 id="faq-heading">Before you book</h2>

        <div className="faq-list">
          <details>
            <summary>How do I book?</summary>
            <p>
              <Link to="/book">Start a booking</Link>, choose a day the barber is free,
              pick your service and a time, then enter your name and phone number.
              It takes about a minute.
            </p>
          </details>

          <details>
            <summary>Do I need an account?</summary>
            <p>
              No. You only need your name and phone number. After booking you get a
              reference number to keep.
            </p>
          </details>

          <details>
            <summary>How fast will I get confirmation?</summary>
            <p>
              Straight away. Your booking is confirmed on screen the moment you submit
              it, and the time is reserved for you. The barber may also call you on the
              number you gave.
            </p>
          </details>

          <details>
            <summary>How much does it cost?</summary>
            <p>
              Prices are on the <Link to="/services">services page</Link>. You pay the
              barber in person at {BARBER_IDENTITY.location}.
            </p>
          </details>

          <details>
            <summary>Can I change or cancel my booking?</summary>
            <p>
              You can <Link to="/manage">cancel online</Link> with your reference and phone
              number up to 2 hours before. To change the time, cancel and book a new one.
              Your details are only used to manage your appointment, see our{" "}
              <Link to="/privacy">privacy policy</Link>.
            </p>
          </details>
        </div>
      </div>
    </section>
  );
}
