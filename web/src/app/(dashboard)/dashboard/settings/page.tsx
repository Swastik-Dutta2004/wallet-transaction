"use client";

import { useSession } from "@better-auth-ui/react";
import { AccountStatus } from "@/components/settings/account-status";
import { AppearanceSettings } from "@/components/settings/appearance-settings";
import { ConnectedAccounts } from "@/components/settings/connected-accounts";
import { ProfileSettings } from "@/components/settings/profile-settings";
import { SecuritySettings } from "@/components/settings/security-settings";
import { useAuth } from "@/features/auth/context/auth-context";
import { authClient } from "@/lib/auth-client";

export default function SettingsPage() {
  const { user } = useAuth();
  const session = useSession(authClient);

  const displayName = user?.name?.trim() || "Wallet user";
  const displayEmail = user?.email || "No email";
  const sessionUser = session.data?.user;
  const currentSessionToken = session.data?.session?.token ?? null;

  return (
    <>
<div className="mb-8">
            <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              Settings
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage your profile, sign-in methods and security.
            </p>
          </div>

          {user ? (
            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
              <div className="space-y-5">
                <ProfileSettings
                  key={user.name}
                  user={user}
                  emailVerified={sessionUser?.emailVerified ?? false}
                  createdAt={sessionUser?.createdAt}
                />
                <SecuritySettings currentSessionToken={currentSessionToken} />
                <ConnectedAccounts />
              </div>

              <aside className="space-y-5">
                <AppearanceSettings />
                <AccountStatus role={user.role} />
              </aside>
            </div>
          ) : null}
    </>
  );
}

