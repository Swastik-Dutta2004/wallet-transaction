"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Loader from "@/components/kokonutui/loader";
import { useAuth } from "@/features/auth/context/auth-context";

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      router.replace(isAuthenticated ? "/dashboard" : "/landing");
    }
  }, [isAuthenticated, isLoading, router]);

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <Loader title="Redirecting…" subtitle="" size="sm" />
    </main>
  );
}
