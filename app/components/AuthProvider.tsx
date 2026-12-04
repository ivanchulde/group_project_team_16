"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

interface User {
  id: string;
  fullName: string;
  email: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  refresh: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

async function fetchCurrentUser(): Promise<User | null> {
  try {
    const response = await fetch("/api/v1/auth/me", { cache: "no-store" });
    if (!response.ok) return null;
    const data = await response.json();
    return data.user ?? null;
  } catch {
    return null;
  }
}

/**
 * Client-side authentication provider (Week 05 feature).
 *
 * Fetches the current user from the /api/v1/auth/me endpoint on mount
 * and exposes the session through React context so any component can
 * check whether the visitor is logged in.
 */
export default function AuthProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setUser(await fetchCurrentUser());
    setLoading(false);
  }, []);

  // Revalidate the session whenever the route changes. Without this, signing
  // in or out through client-side navigation would leave the header showing
  // stale authentication state because the provider never remounts.
  useEffect(() => {
    let active = true;

    fetchCurrentUser().then((nextUser) => {
      if (!active) return;
      setUser(nextUser);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [pathname]);

  return (
    <AuthContext value={{ user, loading, refresh }}>
      {children}
    </AuthContext>
  );
}
