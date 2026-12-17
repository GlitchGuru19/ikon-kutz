/**
 * RoleRoute
 * Wrapper component that restricts access based on user role (e.g., admin vs. customer).
 * Checks user's role and denies access if they don't have the required role.
 */

import { Navigate } from "react-router-dom";
import { useAuthStore } from "@/store/auth-store";
import type { UserRole } from "@/types";

interface RoleRouteProps {
  allowedRole: UserRole;
  children: React.ReactNode;
}

export function RoleRoute({ allowedRole, children }: RoleRouteProps) {
  const user = useAuthStore((state) => state.user);

  if (!user || user.role !== allowedRole) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
