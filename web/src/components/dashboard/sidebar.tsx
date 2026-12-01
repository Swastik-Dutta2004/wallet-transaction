"use client";

import { cn } from "cn";
import {
  CreditCard,
  LayoutDashboard,
  LogOut,
  ReceiptText,
  RotateCcw,
  Settings,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/context/auth-context";

const navigation = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Wallet", href: "/wallet", icon: Wallet },
  { label: "Transactions", href: "/dashboard/transactions", icon: ReceiptText },
  { label: "Payments", href: "/dashboard/payments", icon: CreditCard },
  { label: "Refund", href: "/dashboard/refund", icon: RotateCcw },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
] as const;

export function Sidebar() {
  const pathname = usePathname();
  const { logout } = useAuth();

  const renderLink = (item: (typeof navigation)[number]) => {
    const Icon = item.icon;
    const active = pathname === item.href;

    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
          active
            ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground shadow-sm"
            : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
        )}
      >
        {active ? (
          <span
            className="absolute -left-4 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-emerald-500"
            aria-hidden="true"
          />
        ) : null}
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        {item.label}
      </Link>
    );
  };

  return (
    <>
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r bg-sidebar px-4 py-5 lg:flex">
        <div className="flex items-center gap-3 px-2 pb-7">
          <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <span className="size-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
          </span>
          <div>
            <p className="font-heading text-base font-semibold tracking-tight">Wallet</p>
            <p className="text-xs text-muted-foreground">Payments workspace</p>
          </div>
        </div>

        <nav aria-label="Dashboard navigation" className="space-y-1.5">
          {navigation.map(renderLink)}
        </nav>

        <div className="mt-auto border-t pt-4">
          <Button
            type="button"
            variant="ghost"
            className="w-full justify-start text-sidebar-foreground/70"
            onClick={logout}
          >
            <LogOut aria-hidden="true" />
            Logout
          </Button>
        </div>
      </aside>

      <nav
        aria-label="Dashboard navigation"
        className="flex gap-1.5 overflow-x-auto border-b bg-sidebar px-3 py-2 lg:hidden"
      >
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground shadow-sm ring-1 ring-border/70"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="shrink-0"
          onClick={logout}
        >
          <LogOut aria-hidden="true" />
          Logout
        </Button>
      </nav>
    </>
  );
}
