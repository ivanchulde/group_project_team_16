"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAuth } from "@/app/components/AuthProvider";

export function SignOutButton() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [busy, setBusy] = useState(false);

  async function handleSignOut() {
    setBusy(true);
    try {
      await fetch("/api/v1/auth/logout", { method: "POST" });
      await refresh();
      router.push("/login");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={busy}
      className="rounded-full border border-border bg-surface px-4 py-2 text-sm font-semibold text-primary-dark transition hover:border-primary/40 disabled:opacity-60"
    >
      {busy ? "Saliendo…" : "Cerrar sesión"}
    </button>
  );
}
