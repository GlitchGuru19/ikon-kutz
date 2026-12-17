/**
 * Purpose: Shows a helpful fallback when a customer opens a route that does not exist.
 * Why: A clear return path is better than leaving a visitor on a blank page.
 * Inputs/Props: No props.
 * Output/Returns: A compact not-found message and a link back to the IkonKutz homepage.
 */

import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

/**
 * Purpose: Renders the public route fallback page.
 * Why: Customers can recover from an incorrect or outdated link without losing their way.
 * Inputs/Props: No props.
 * Output/Returns: A small 404 state with a homepage link.
 */
export function NotFoundPage() {
  return (
    <main className="page-main not-found-page">
      <div className="container not-found-content">
        <span className="section-kicker">404 · PAGE NOT FOUND</span>
        <h1>That page isn't here.</h1>
        <p>Head back to IkonKutz and choose a service or start a booking.</p>
        <Link className="button button-primary" to="/"><ArrowLeft size={17} /> Back to home</Link>
      </div>
    </main>
  );
}
