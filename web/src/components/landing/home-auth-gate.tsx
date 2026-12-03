"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import Loader from "@/components/kokonutui/loader";
import { useAuth } from "@/features/auth/context/auth-context";

export default function HomeAuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, router]);

  if (isAuthenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <Loader title="Redirecting…" subtitle="" size="sm" />
      </main>
    );
  }

  return <>{children}</>;
}
