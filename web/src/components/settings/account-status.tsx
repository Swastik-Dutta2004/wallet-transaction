"use client";

import { CircleCheck, CircleDollarSign, UserRound } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { walletStatusLabel } from "@/features/wallet/api";
import { useWallet } from "@/features/wallet/use-wallet";
import type { UserRole } from "@/types/auth";

const roleLabels: Record<UserRole, string> = {
  user: "User",
  admin: "Admin",
  merchant: "Merchant",
};

export function AccountStatus({ role }: { role?: UserRole }) {
  const wallet = useWallet();
  const status = wallet.data ? walletStatusLabel(wallet.data.wallet.status) : null;

  return (
    <Card id="account">
      <CardHeader>
        <CardTitle>Account</CardTitle>
        <CardDescription>Read-only account and wallet details.</CardDescription>
      </CardHeader>

      <CardContent>
        <dl className="divide-y">
          <div className="flex items-center justify-between gap-4 py-3 first:pt-0">
            <dt className="flex items-center gap-2 text-sm text-muted-foreground">
              <UserRound className="size-3.5" aria-hidden="true" />
              Role
            </dt>
            <dd className="text-sm font-medium">
              {role ? roleLabels[role] : "User"}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="flex items-center gap-2 text-sm text-muted-foreground">
              <CircleCheck className="size-3.5" aria-hidden="true" />
              Wallet status
            </dt>
            <dd>
              {wallet.isPending ? (
                <span className="text-sm text-muted-foreground">Loading…</span>
              ) : status ? (
                <span
                  className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-medium ${
                    status === "Active"
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                      : "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                  }`}
                >
                  <span
                    className={`size-1.5 rounded-full ${
                      status === "Active" ? "bg-emerald-600" : "bg-amber-600"
                    }`}
                    aria-hidden="true"
                  />
                  {status}
                </span>
              ) : (
                <span className="text-sm text-muted-foreground">Unavailable</span>
              )}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4 py-3 last:pb-0">
            <dt className="flex items-center gap-2 text-sm text-muted-foreground">
              <CircleDollarSign className="size-3.5" aria-hidden="true" />
              Currency
            </dt>
            <dd className="text-sm font-medium">
              {wallet.data?.wallet.currency ?? "INR"}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
