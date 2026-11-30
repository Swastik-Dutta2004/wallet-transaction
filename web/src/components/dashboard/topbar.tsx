"use client";

import { Bell, ChevronDown } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/context/auth-context";

interface TopbarProps {
  title: string;
  userName: string;
  userEmail: string;
}

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}

export function Topbar({ title, userName, userEmail }: TopbarProps) {
  const { logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">Wallet workspace</p>
          <h1 className="truncate font-heading text-lg font-semibold tracking-tight">
            {title}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Notifications"
              aria-expanded={showNotifications}
              aria-controls="dashboard-notifications"
              onClick={() => setShowNotifications((current) => !current)}
              className="relative"
            >
              <Bell aria-hidden="true" />
              <span
                className="absolute right-2 top-2 size-1.5 rounded-full bg-emerald-500 ring-2 ring-background"
                aria-hidden="true"
              />
            </Button>

            {showNotifications ? (
              <div
                id="dashboard-notifications"
                className="absolute right-0 top-full mt-2 w-72 rounded-2xl border bg-popover p-4 text-sm shadow-xl ring-1 ring-border"
              >
                <p className="font-medium">Recent activity</p>
                <p className="mt-1 text-muted-foreground">
                  A transfer of ₹2,400 to Meera Iyer was completed yesterday.
                </p>
              </div>
            ) : null}
          </div>

          <details className="relative">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl p-1 transition-colors hover:bg-muted [&::-webkit-details-marker]:hidden">
              <span className="grid size-9 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground shadow-sm ring-2 ring-border">
                {initials(userName)}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-sm leading-tight font-medium">
                  {userName}
                </span>
                <span className="block text-xs leading-tight text-muted-foreground">
                  {userEmail}
                </span>
              </span>
              <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
            </summary>

            <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl border bg-popover p-1 text-sm shadow-xl ring-1 ring-border">
              <Button type="button" variant="ghost" className="w-full justify-start">
                Profile
              </Button>
              <Button type="button" variant="ghost" className="w-full justify-start">
                Settings
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="w-full justify-start"
                onClick={logout}
              >
                Sign out
              </Button>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
