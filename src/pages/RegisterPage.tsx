/**
 * RegisterPage
 * User registration page for new users to create an account with email and password.
 * Validates input, creates a new user account, and stores authentication credentials.
 */

import { useNavigate, Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { AuthForm } from "@/forms/AuthForm";
import { registerUser } from "@/api/auth";
import { useAuthStore } from "@/store/auth-store";
import { getFriendlyError } from "@/lib/utils";

export function RegisterPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const registerMutation = useMutation({
    mutationFn: registerUser,
    onSuccess: (payload) => {
      setAuth({ user: payload.data.user, token: payload.data.token });
      toast.success("Account created successfully");
      navigate("/");
    },
    onError: (error) => toast.error(getFriendlyError(error, "Registration failed")),
  });

  return (
    <section className="container narrow-section">
      <AuthForm
        mode="register"
        isSubmitting={registerMutation.isPending}
        onSubmit={async (values) => {
          await registerMutation.mutateAsync(
            values as { name: string; email: string; password: string },
          );
        }}
      />
      <p className="auth-switch">
        Already have an account? <Link to="/login">Login here</Link>
      </p>
    </section>
  );
}
