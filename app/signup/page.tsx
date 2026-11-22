import Link from "next/link";

import { AuthForm } from "@/app/components/auth/AuthForm";

export default function SignupPage() {
  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <div className="rounded-2xl bg-surface p-8 shadow-sm ring-1 ring-border">
        <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-primary">
          Configuración inicial
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Crear administrador
        </h1>
        <p className="mt-2 mb-7 text-sm leading-6 text-muted">
          Solo se permite un administrador. Si la cuenta semilla aún no ha sido reclamada, esta
          forma la activará con su contraseña.
        </p>

        <AuthForm mode="signup" />

        <p className="mt-6 text-sm text-muted">
          ¿Ya tiene una cuenta?{" "}
          <Link href="/login" className="font-semibold text-primary-dark hover:underline">
            Iniciar sesión
          </Link>
        </p>
      </div>
    </main>
  );
}
