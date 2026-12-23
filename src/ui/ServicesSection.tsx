/**
 * Purpose: Shows the available haircut and grooming services retrieved from Supabase.
 * Why: Customers should always see the barber's current active service menu.
 * Inputs/Props: Optional section heading, intro copy, and compact mode.
 * Output/Returns: A list of active service rows linking to the booking flow.
 */

import { motion } from "motion/react";
import { ArrowUpRight, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import { formatKwacha } from "@/data/demoData";
import { ScissorsLoader } from "@/ui/ScissorsLoader";
import { useServices } from "@/hooks/useServices";
import { useServiceImages } from "@/hooks/useServiceImages";
import { serviceImageUrl } from "@/lib/serviceImages";
import type { ServiceImage } from "@/lib/serviceImages";
import type { Service } from "@/lib/services";

interface ServicesSectionProps {
  title?: string;
  description?: string;
  compact?: boolean;
}

/**
 * Purpose: Renders one service as a horizontal menu row.
 * Why: Customers can quickly compare the service, duration, and price.
 * Inputs/Props: One service record returned by Supabase.
 * Output/Returns: An article containing service information and its booking link.
 */
function ServiceRow({ service, photos }: { service: Service; photos: ServiceImage[] }) {
  return (
    <article className="service-row">
      <div className="service-row-main">
        <h3>{service.name}</h3>
        <p>{service.description}</p>

        {photos.length > 0 ? (
          <div className="service-photos">
            {photos.map((photo) => (
              <img
                key={photo.id}
                src={serviceImageUrl(photo.image_path)}
                alt={`${service.name} example`}
                loading="lazy"
                decoding="async"
              />
            ))}
          </div>
        ) : null}

        <span className="service-duration">
          <Clock3 size={14} strokeWidth={1.8} />
          {service.duration_minutes} min
        </span>
      </div>

      <div className="service-row-action">
        <strong className="service-price">
          {formatKwacha(service.price)}
        </strong>

        <Link
          className="button button-outline service-select-button"
          to={`/book?serviceId=${service.id}`}
        >
          Select
          <ArrowUpRight size={16} strokeWidth={1.9} />
        </Link>
      </div>
    </article>
  );
}

export function ServicesSection({
  title = "The service menu",
  description = "A considered cut and a clean finish. Choose the service that suits you.",
  compact = false,
}: ServicesSectionProps) {
  // Retrieves the same active service records that the booking flow will use.
  const { services, loading, error } = useServices();
  const serviceImages = useServiceImages();

  // Limits the homepage preview to three services.
  const visibleServices = compact ? services.slice(0, 3) : services;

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

          {compact ? (
            <Link className="text-link section-heading-link" to="/services">
              View all services
              <ArrowUpRight size={17} strokeWidth={1.9} />
            </Link>
          ) : null}
        </div>

        <div className="service-list">
          {loading ? (
            <ScissorsLoader label="Loading services..." />
          ) : error ? (
            <p className="field-error">
              We couldn't load the service menu. Please try again shortly.
            </p>
          ) : visibleServices.length === 0 ? (
            <p className="booking-helper-text">
              No services are currently available.
            </p>
          ) : (
            visibleServices.map((service) => (
              <ServiceRow key={service.id} service={service} photos={serviceImages[service.id] ?? []} />
            ))
          )}
        </div>
      </div>
    </motion.section>
  );
}