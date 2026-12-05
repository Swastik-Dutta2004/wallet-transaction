"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AuthProvider as BetterAuthProvider } from "@/components/auth/auth-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/features/auth/context/auth-context";
import { authClient } from "@/lib/auth-client";
import { createQueryClient } from "@/lib/query-client";

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);
  const router = useRouter();

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      storageKey="wallet.theme"
    >
      <QueryClientProvider client={queryClient}>
        <BetterAuthProvider
          authClient={authClient}
          redirectTo="/dashboard"
          socialProviders={["google", "github"]}
          emailAndPassword={{
            confirmPassword: true,
            forgotPassword: false,
            name: true,
            requireEmailVerification: false,
            strengthMeter: true,
          }}
          navigate={({ to, replace }) => {
            if (replace) {
              router.replace(to);
            } else {
              router.push(to);
            }
          }}
          Link={Link}
        >
          <TooltipProvider>
            <AuthProvider>{children}</AuthProvider>
          </TooltipProvider>
          <Toaster />
        </BetterAuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
