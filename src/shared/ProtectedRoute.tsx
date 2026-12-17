/**
 * ProtectedRoute
 * Wrapper component that restricts access to authenticated users only.
 * Redirects unauthenticated users to login page with the intended destination saved.
 */

import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "@/store/auth-store";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const location = useLocation();
  const { token, hasHydrated } = useAuthStore();

  if (!hasHydrated) {
    return <div className="center-card">Loading your session...</div>;
  }

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}
