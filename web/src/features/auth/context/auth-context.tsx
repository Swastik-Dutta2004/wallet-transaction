"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";
import { authQueryKeys } from "@better-auth-ui/core";
import { useSession } from "@better-auth-ui/react";
import { useQueryClient } from "@tanstack/react-query";
import { authClient, clearStoredAuthToken, storeAuthToken } from "@/lib/auth-client";
import { setAuthToken, setUnauthorizedHandler } from "@/lib/axios";
import type { AuthUser, UserRole } from "@/types/auth";

const ROLES: UserRole[] = ["user", "admin", "merchant"];

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function isRole(value: unknown): value is UserRole {
  return typeof value === "string" && ROLES.includes(value as UserRole);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data, isPending } = useSession(authClient);

  const session = data?.session;
  const sessionUser = data?.user;
  const sessionToken = session?.token ?? null;

  // Keep the axios client in sync during render so child effects can request
  // wallet data on the same commit that authentication becomes available.
  if (sessionToken) {
    setAuthToken(sessionToken);
  } else if (!isPending) {
    setAuthToken(null);
  }

  useEffect(() => {
    if (sessionToken) {
      storeAuthToken(sessionToken);
      setAuthToken(sessionToken);
    } else if (!isPending) {
      clearStoredAuthToken();
      setAuthToken(null);
    }
  }, [isPending, sessionToken]);

  const logout = useCallback(async () => {
    let signedOut = false;

    try {
      await authClient.signOut();
      signedOut = true;
    } catch {
      // Local state must still be cleared if the server is unreachable.
    } finally {
      clearStoredAuthToken();
      setAuthToken(null);

      // The Better Auth UI session is a TanStack Query cache entry. Clear it
      // immediately so guards stop treating the user as authenticated, then
      // confirm against the server only if the sign-out request succeeded.
      queryClient.setQueryData(authQueryKeys.session, null);

      if (signedOut) {
        void queryClient.invalidateQueries({ queryKey: authQueryKeys.session });
      }

      router.replace("/auth/sign-in");
    }
  }, [queryClient, router]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      void logout();
    });

    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const user = useMemo<AuthUser | null>(() => {
    if (!sessionUser) return null;

    const role = (sessionUser as { role?: unknown }).role;
    const image = (sessionUser as { image?: unknown }).image;

    return {
      id: sessionUser.id,
      name: sessionUser.name,
      email: sessionUser.email,
      ...(typeof image === "string" && image ? { image } : {}),
      ...(isRole(role) ? { role } : {}),
    };
  }, [sessionUser]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading: isPending,
      logout,
    }),
    [isPending, logout, user],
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
