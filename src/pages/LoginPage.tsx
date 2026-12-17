/**
 * LoginPage
 * User authentication page allowing existing users to log in with email and password.
 * Handles login errors, stores authentication tokens, and redirects to intended page after login.
 */

import { useLocation, useNavigate, Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { AuthForm } from "@/forms/AuthForm";
import { loginUser, getCurrentUser } from "@/api/auth";
import { useAuthStore } from "@/store/auth-store";
import { getFriendlyError } from "@/lib/utils";

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setAuth = useAuthStore((state) => state.setAuth);

  const loginMutation = useMutation({
    mutationFn: loginUser,
    onSuccess: async (payload) => {
      setAuth({ user: payload.data.user, token: payload.data.token });

      try {
        const me = await getCurrentUser();
        setAuth({ user: me.data, token: payload.data.token });
      } catch {
        setAuth({ user: payload.data.user, token: payload.data.token });
      }

      toast.success("Login successful");
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from || "/");
    },
    onError: (error) => toast.error(getFriendlyError(error, "Login failed")),
  });

  return (
    <section className="container narrow-section">
      <AuthForm
        mode="login"
        isSubmitting={loginMutation.isPending}
        onSubmit={async (values) => {
          await loginMutation.mutateAsync(values as { email: string; password: string });
        }}
      />
      <p className="auth-switch">
        Need an account? <Link to="/register">Register here</Link>
      </p>
    </section>
  );
}
