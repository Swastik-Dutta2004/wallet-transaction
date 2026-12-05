"use client";

import { createAuthClient } from "better-auth/react";

const TOKEN_STORAGE_KEY = "wallet.auth.token";

export function getStoredAuthToken(): string | null {
  if (typeof window === "undefined") return null;

  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function storeAuthToken(token: string) {
  if (typeof window === "undefined") return;

  try {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // The in-memory auth state still works for this tab.
  }
}

export function clearStoredAuthToken() {
  if (typeof window === "undefined") return;

  try {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Nothing else to clear when storage is unavailable.
  }
}

// Auth requests are served from the same origin and proxied to the Express
// API by Next.js. That keeps the session cookie first-party, which OAuth
// redirects require. API calls to the Express origin use the bearer token
// returned by Better Auth.
export const authClient = createAuthClient({
  fetchOptions: {
    onSuccess: (ctx) => {
      const token = ctx.response.headers.get("set-auth-token");

      if (token) {
        storeAuthToken(token);
      }

      if (ctx.request.url.toString().includes("/sign-out")) {
        clearStoredAuthToken();
      }
    },
    onError: (ctx) => {
      if (ctx.response.status === 401) {
        clearStoredAuthToken();
      }
    },
    auth: {
      type: "Bearer",
      token: () => getStoredAuthToken() ?? "",
    },
  },
});
