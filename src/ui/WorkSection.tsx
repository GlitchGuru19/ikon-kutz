/**
 * Purpose: "Recent work" gallery on the home page.
 * Why: Shows the barber's real cuts. It appears automatically once the admin has
 * uploaded at least one visible photo, and stays completely hidden until then.
 */

import { useEffect, useState } from "react";
import { getPortfolio, portfolioImageUrl } from "@/lib/portfolio";
import type { PortfolioItem } from "@/lib/portfolio";

export function WorkSection() {
  const [items, setItems] = useState<PortfolioItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    getPortfolio()
      .then((result) => { if (!cancelled) setItems(result); })
      .catch(() => { /* A failed gallery should never break the home page. */ });
    return () => { cancelled = true; };
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="work-section" aria-labelledby="work-heading">
      <div className="container">
        <span className="section-kicker">RECENT WORK</span>
        <h2 id="work-heading">Fresh from the chair</h2>

        <ul className="work-grid">
          {items.map((item) => (
            <li key={item.id}>
              <img
                src={portfolioImageUrl(item.image_path)}
                alt={item.caption ? `IkonKutz haircut: ${item.caption}` : "A haircut by IkonKutz"}
                loading="lazy"
                decoding="async"
              />
              {item.caption ? <span>{item.caption}</span> : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
