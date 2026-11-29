"use client";

import { cn } from "cn";
import {
  CreditCard,
  LayoutDashboard,
  LogOut,
  ReceiptText,
  Settings,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";

const navigation = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Wallet", href: "/wallet", icon: Wallet },
  { label: "Transactions", href: "/dashboard/transactions", icon: ReceiptText },
  { label: "Payments", href: "/dashboard/payments", icon: CreditCard },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
] as const;

export function Sidebar() {
  const pathname = usePathname();

  const renderLink = (item: (typeof navigation)[number]) => {
    const Icon = item.icon;
    const active = pathname === item.href;

    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
          active
            ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
            : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
        )}
      >
        <Icon className="size-4" aria-hidden="true" />
        {item.label}
      </Link>
    );
  };

  return (
    <>
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r bg-sidebar px-4 py-5 lg:flex">
        <div className="flex items-center gap-2 px-2 pb-6">
          <span className="size-7 rounded-md bg-foreground" aria-hidden="true" />
          <span className="font-heading text-base font-semibold tracking-tight">Wallet</span>
        </div>

        <nav aria-label="Dashboard navigation" className="space-y-1">
          {navigation.map(renderLink)}
        </nav>

        <div className="mt-auto border-t pt-4">
          <Button type="button" variant="ghost" className="w-full justify-start text-sidebar-foreground/70">
            <LogOut aria-hidden="true" />
            Logout
          </Button>
        </div>
      </aside>

      <nav
        aria-label="Dashboard navigation"
        className="flex gap-1 overflow-x-auto border-b bg-sidebar px-3 py-2 lg:hidden"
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
                "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
        <Button type="button" variant="ghost" size="sm" className="shrink-0">
          <LogOut aria-hidden="true" />
          Logout
        </Button>
      </nav>
    </>
  );
}
