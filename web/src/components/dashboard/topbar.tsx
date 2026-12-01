"use client";

import { Bell } from "lucide-react";
import { useEffect, useState } from "react";
import ProfileDropdown, {
  type AccountTheme,
} from "@/components/kokonutui/profile-dropdown";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/context/auth-context";
import { useWallet } from "@/features/wallet/use-wallet";

const THEME_STORAGE_KEY = "wallet.theme";

interface TopbarProps {
  title: string;
  userName: string;
  userEmail: string;
}

function applyTheme(theme: AccountTheme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
}

export function Topbar({ title, userName, userEmail }: TopbarProps) {
  const { logout, user } = useAuth();
  const { data } = useWallet();
  const [showNotifications, setShowNotifications] = useState(false);
  const [theme, setTheme] = useState<AccountTheme>("light");

  useEffect(() => {
    let stored: string | null = null;

    try {
      stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
      // Browser storage is best-effort; the default theme still applies.
    }

    const nextTheme: AccountTheme = stored === "dark" ? "dark" : "light";
    applyTheme(nextTheme);

    queueMicrotask(() => setTheme(nextTheme));
  }, []);

  const changeTheme = (nextTheme: AccountTheme) => {
    setTheme(nextTheme);
    applyTheme(nextTheme);

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // The selected theme still applies for this page.
    }
  };

  const accountName = user?.name || userName || "Wallet user";
  const accountEmail = user?.email || userEmail || "No email";
  const accountId = user?.id || accountEmail;
  const accounts = [
    { id: accountId, name: accountName, email: accountEmail },
  ];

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

          <ProfileDropdown
            accounts={accounts}
            defaultAccountId={accountId}
            onSignOut={logout}
            onThemeChange={changeTheme}
            status={data?.wallet.status}
            theme={theme}
          />
        </div>
      </div>
    </header>
  );
}
