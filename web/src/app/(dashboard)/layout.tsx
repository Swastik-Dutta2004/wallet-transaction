"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import Loader from "@/components/kokonutui/loader";
import { useAuth } from "@/features/auth/context/auth-context";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/auth/sign-in");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <Loader title="Restoring your session…" subtitle="" size="sm" />
      </main>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
