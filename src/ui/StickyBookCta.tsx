/**
 * Purpose: A "Book now" bar pinned to the bottom of the screen on phones.
 * Why: Most visitors arrive on a phone from a social link; the booking button should
 * always be one tap away. Hidden on the booking and admin pages where it is not needed.
 */

import { Link, useLocation } from "react-router-dom";
import { CalendarCheck } from "lucide-react";
import { isAdminPath } from "@/config/admin";

export function StickyBookCta() {
  const { pathname } = useLocation();

  if (pathname.startsWith("/book") || isAdminPath(pathname) || pathname.startsWith("/supabase-test")) {
    return null;
  }

  return (
    <div className="sticky-book-cta">
      <Link className="button button-primary" to="/book">
        <CalendarCheck size={18} strokeWidth={1.9} />
        Book your cut
      </Link>
    </div>
  );
}
