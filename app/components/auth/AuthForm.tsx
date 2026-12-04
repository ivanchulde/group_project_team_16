"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { useAuth } from "@/app/components/AuthProvider";

interface AuthFormProps {
  mode: "login" | "signup";
  redirectTo?: string;
}

interface FieldErrors {
  [field: string]: string;
}

export function AuthForm({ mode, redirectTo = "/" }: AuthFormProps) {
  const router = useRouter();
  const { refresh } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const safeRedirect =
    redirectTo.startsWith("/") && !redirectTo.startsWith("//") ? redirectTo : "/";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setFieldErrors({});

    try {
      const response = await fetch(`/api/v1/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "signup" ? { fullName, email, password } : { email, password },
        ),
      });
      const data: { error?: string; fieldErrors?: FieldErrors } = await response.json();

      if (!response.ok) {
        setError(data.error ?? "No se pudo completar la solicitud.");
        setFieldErrors(data.fieldErrors ?? {});
        return;
      }

      await refresh();
      router.push(safeRedirect);
      router.refresh();
    } catch {
      setError("No se pudo conectar con el servidor. Intente nuevamente.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/40";
  const labelClass = "block text-sm font-medium text-foreground";

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {mode === "signup" && (
        <div>
          <label className={labelClass} htmlFor="fullName">
            Nombre completo
          </label>
          <input
            id="fullName"
            name="fullName"
            autoComplete="name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            className={inputClass}
            aria-invalid={Boolean(fieldErrors.fullName)}
          />
          {fieldErrors.fullName && (
            <p className="mt-1 text-xs text-primary-dark">{fieldErrors.fullName}</p>
          )}
        </div>
      )}

      <div>
        <label className={labelClass} htmlFor="email">
          Correo electrónico
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={inputClass}
          aria-invalid={Boolean(fieldErrors.email)}
        />
        {fieldErrors.email && (
          <p className="mt-1 text-xs text-primary-dark">{fieldErrors.email}</p>
        )}
      </div>

      <div>
        <label className={labelClass} htmlFor="password">
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className={inputClass}
          aria-invalid={Boolean(fieldErrors.password)}
        />
        {fieldErrors.password && (
          <p className="mt-1 text-xs text-primary-dark">{fieldErrors.password}</p>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-primary-light px-3 py-2 text-sm text-primary-dark">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting
          ? "Procesando…"
          : mode === "signup"
            ? "Crear administrador"
            : "Iniciar sesión"}
      </button>
    </form>
  );
}
