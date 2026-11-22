export const instant = false;

import Link from "next/link";

import { AuthForm } from "@/app/components/auth/AuthForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <div className="rounded-2xl bg-surface p-8 shadow-sm ring-1 ring-border">
        <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-primary">
          Acceso restringido
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Iniciar sesión</h1>
        <p className="mt-2 mb-7 text-sm leading-6 text-muted">
          Ingrese con su cuenta de administrador o personal de seguridad para gestionar los accesos.
        </p>

        <AuthForm mode="login" redirectTo={next} />

        <p className="mt-6 text-sm text-muted">
          ¿Primera vez aquí?{" "}
          <Link href="/signup" className="font-semibold text-primary-dark hover:underline">
            Crear el administrador inicial
          </Link>
        </p>
      </div>
    </main>
  );
}
