"use client";

import Link from "next/link";

import { useAuth } from "./AuthProvider";

/**
 * Footer sign-in shortcut. Hidden once a session exists so the footer does not
 * offer a second, redundant authentication action next to the header.
 */
export default function FooterAuthLink() {
  const { user, loading } = useAuth();

  if (loading || user) return null;

  return (
    <Link
      href="/login"
      className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-foreground"
    >
      Administrator sign in
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="h-4 w-4"
      >
        <path
          d="M5 12h14M13 6l6 6-6 6"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </Link>
  );
}
