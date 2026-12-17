/**
 * Purpose: Shows the available haircut and grooming services with their sample duration and Kwacha price.
 * Why: Customers need to compare the barber's menu quickly before moving into the booking flow.
 * Inputs/Props: Optional section heading, intro copy, and a compact flag for the homepage preview.
 * Output/Returns: A list of service rows, each linking to booking with its service preselected.
 */

import { motion } from "motion/react";
import { ArrowUpRight, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import { BARBER_SERVICES, formatKwacha, type BarberService } from "@/data/demoData";

/**
 * Purpose: Defines the optional content controls accepted by the services section.
 * Why: The same menu component can be reused on the homepage and the full services route without duplicating data.
 * Inputs/Props: An optional title, description, and compact mode.
 * Output/Returns: The TypeScript props contract for ServicesSection.
 */
interface ServicesSectionProps {
  title?: string;
  description?: string;
  compact?: boolean;
}

/**
 * Purpose: Renders one service as a clear horizontal menu row.
 * Why: A list row keeps the menu scannable and avoids a grid of repetitive nested cards.
 * Inputs/Props: One BarberService containing its label, duration, price, and description.
 * Output/Returns: An article with service details and a link to booking for that exact service.
 */
function ServiceRow({ service }: { service: BarberService }) {
  return (
    <article className="service-row">
      <div className="service-row-main">
        <h3>{service.name}</h3>
        <p>{service.description}</p>
        <span className="service-duration"><Clock3 size={14} strokeWidth={1.8} /> {service.durationMinutes} min</span>
      </div>
      <div className="service-row-action">
        <strong className="service-price">{formatKwacha(service.price)}</strong>
        <Link className="button button-outline service-select-button" to={`/book?serviceId=${service.id}`}>
          Select <ArrowUpRight size={16} strokeWidth={1.9} />
        </Link>
      </div>
    </article>
  );
}

/**
 * Purpose: Displays either the full menu or a shorter preview of the menu on the homepage.
 * Why: Reusing one component keeps service names, prices, durations, and booking links consistent on every route.
 * Inputs/Props: Optional title and description text plus compact=true to show only the first three services.
 * Output/Returns: A section containing the heading, service rows, and a clear note that the menu values are demo data.
 */
export function ServicesSection({
  title = "The service menu",
  description = "A considered cut and a clean finish. Choose the service that suits you.",
  compact = false,
}: ServicesSectionProps) {
  // Limits the homepage preview to three choices while the dedicated Services page still shows the whole menu.
  const visibleServices = compact ? BARBER_SERVICES.slice(0, 3) : BARBER_SERVICES;

  return (
    <motion.section
      className="section services-section"
      id="services"
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="container">
        <div className="section-heading-row">
          <div className="section-heading-copy">
            <span className="section-kicker">THE MENU</span>
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
          {/* The homepage preview offers a route to the complete menu; the full services page omits this redundant link. */}
          {compact ? (
            <Link className="text-link section-heading-link" to="/services">
              View all services <ArrowUpRight size={17} strokeWidth={1.9} />
            </Link>
          ) : null}
        </div>

        <div className="service-list">
          {/* Maps each sample menu item to one clean service row; the real service records will replace BARBER_SERVICES later. */}
          {visibleServices.map((service) => (
            <ServiceRow key={service.id} service={service} />
          ))}
        </div>

        <p className="menu-demo-note">Sample menu and prices for this UI demo. Confirm the barber's real services and rates before launch.</p>
      </div>
    </motion.section>
  );
}
