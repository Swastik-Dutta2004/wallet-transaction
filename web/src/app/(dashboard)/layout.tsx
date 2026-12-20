"use client";

import { motion } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import Loader from "@/components/kokonutui/loader";
import { DashboardErrorBoundary } from "@/components/dashboard/dashboard-error-boundary";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { useAuth } from "@/features/auth/context/auth-context";

function titleForPath(pathname: string): string {
  if (pathname === "/dashboard") return "Dashboard";
  if (pathname === "/wallet") return "Wallet";
  if (pathname === "/add-money") return "Add Money";
  if (pathname === "/transfer") return "Transfer";
  if (pathname === "/transactions" || pathname === "/dashboard/transactions") {
    return "Transactions";
  }
  if (pathname === "/payments" || pathname === "/dashboard/payments") {
    return "Payments";
  }
  if (pathname === "/refund" || pathname === "/dashboard/refund") {
    return "Refund";
  }
  if (pathname === "/dashboard/settings") return "Settings";
  return "Dashboard";
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading, user } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/auth/sign-in");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <Loader title="Restoring your session..." subtitle="" size="sm" />
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <Loader title="Redirecting to sign in..." subtitle="" size="sm" />
      </main>
    );
  }

  const displayName = user?.name?.trim() || "Wallet user";
  const displayEmail = user?.email || "No email";

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <div className="lg:pl-64">
        <Topbar
          title={titleForPath(pathname)}
          userName={displayName}
          userEmail={displayEmail}
        />

        <DashboardErrorBoundary>
          <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              {children}
            </motion.div>
          </main>
        </DashboardErrorBoundary>
      </div>
    </div>
  );
}
