/**
 * AuthForm
 * Reusable form component for user authentication (login and registration).
 * Uses React Hook Form and Zod for validation. Supports both login and register modes.
 */

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, registerSchema } from "@/forms/schemas";
import type { z } from "zod";

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

interface AuthFormProps {
  mode: "login" | "register";
  onSubmit: (values: LoginValues | RegisterValues) => Promise<void>;
  isSubmitting: boolean;
}

export function AuthForm({ mode, onSubmit, isSubmitting }: AuthFormProps) {
  const schema = mode === "login" ? loginSchema : registerSchema;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues | RegisterValues>({
    resolver: zodResolver(schema),
    defaultValues:
      mode === "login"
        ? { email: "", password: "" }
        : { name: "", email: "", password: "" },
  });

  return (
    <form className="form-card" onSubmit={handleSubmit((values) => onSubmit(values))}>
      <div className="section-header left">
        <span className="eyebrow">{mode === "login" ? "Welcome back" : "Create account"}</span>
        <h2>{mode === "login" ? "Login to IkonKutz" : "Join IkonKutz"}</h2>
        <p>
          {mode === "login"
            ? "Access your appointments and continue booking."
            : "Create your customer account to start booking clean cuts."}
        </p>
      </div>

      {mode === "register" ? (
        <label className="field">
          <span>Name</span>
          <input type="text" placeholder="John Smith" {...register("name" as const)} />
          {"name" in errors && errors.name ? <small>{errors.name.message}</small> : null}
        </label>
      ) : null}

      <label className="field">
        <span>Email</span>
        <input type="email" placeholder="myname@example.com" {...register("email")} />
        {errors.email ? <small>{errors.email.message}</small> : null}
      </label>

      <label className="field">
        <span>Password</span>
        <input type="password" placeholder="••••••••" {...register("password")} />
        {errors.password ? <small>{errors.password.message}</small> : null}
      </label>

      <button className="btn btn-primary btn-block" disabled={isSubmitting} type="submit">
        {isSubmitting ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
      </button>
    </form>
  );
}
