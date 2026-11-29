"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { setAuthToken, setUnauthorizedHandler } from "@/lib/axios";
import type { AuthSession, AuthUser, UserRole } from "@/types/auth";

const STORAGE_KEY = "wallet.auth.session";
const ROLES: UserRole[] = ["user", "admin", "merchant"];

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (session: AuthSession) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function isRole(value: unknown): value is UserRole {
  return typeof value === "string" && ROLES.includes(value as UserRole);
}

function readUser(value: unknown): AuthUser | null {
  if (!value || typeof value !== "object") return null;

  const candidate = value as Record<string, unknown>;

  if (
    typeof candidate.id !== "string" ||
    typeof candidate.name !== "string" ||
    typeof candidate.email !== "string"
  ) {
    return null;
  }

  return {
    id: candidate.id,
    name: candidate.name,
    email: candidate.email,
    ...(isRole(candidate.role) ? { role: candidate.role } : {}),
  };
}

function tokenIsUsable(token: string) {
  const parts = token.split(".");
  if (parts.length !== 3 || !parts[1]) return false;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const payload = JSON.parse(atob(padded)) as { exp?: unknown };

    return typeof payload.exp === "number" && payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

function readStoredSession(): AuthSession | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    const user = readUser(parsed.user);

    if (typeof parsed.token !== "string" || !tokenIsUsable(parsed.token) || !user) {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return { token: parsed.token, user };
  } catch {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage may be unavailable; the in-memory state stays unauthenticated.
    }
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const stored = readStoredSession();

    if (stored) {
      setAuthToken(stored.token);
    } else {
      setAuthToken(null);
    }

    // Defer the state update so the first client render matches the server's
    // unauthenticated shell and hydration stays stable.
    queueMicrotask(() => {
      if (!active) return;

      if (stored) {
        setSession(stored);
      }
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback((nextSession: AuthSession) => {
    setAuthToken(nextSession.token);
    setSession(nextSession);
    setIsLoading(false);

    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    } catch {
      // The session still works for this tab; persistence is best-effort.
    }
  }, []);

  const logout = useCallback(() => {
    setAuthToken(null);
    setSession(null);
    setIsLoading(false);

    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Nothing else to clear if storage is unavailable.
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout();
      if (pathname !== "/login" && pathname !== "/register") {
        router.replace("/login");
      }
    });

    return () => setUnauthorizedHandler(null);
  }, [logout, pathname, router]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      isAuthenticated: session !== null,
      isLoading,
      login,
      logout,
    }),
    [isLoading, login, logout, session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
