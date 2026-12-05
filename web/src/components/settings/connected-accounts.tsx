"use client";

import { getProviderName } from "@better-auth-ui/core";
import {
  renderProviderIcon,
  useListAccounts,
  useUnlinkAccount,
} from "@better-auth-ui/react";
import { Mail, Unlink } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/lib/auth-client";
import { errorMessage, formatDate } from "./helpers";

const PROVIDER_LABELS: Record<string, string> = {
  credential: "Email & password",
  google: "Google",
  github: "GitHub",
};

function providerLabel(providerId: string) {
  return PROVIDER_LABELS[providerId] ?? getProviderName(providerId);
}

export function ConnectedAccounts() {
  const accounts = useListAccounts(authClient);
  const unlinkAccount = useUnlinkAccount(authClient);

  const canUnlink = (accounts.data?.length ?? 0) > 1;

  const handleUnlink = async (accountId: string, providerId: string) => {
    try {
      await unlinkAccount.mutateAsync({ accountId });
      toast.success(`${providerLabel(providerId)} disconnected.`);
    } catch (error) {
      toast.error(
        errorMessage(error, "Could not disconnect that sign-in method.")
      );
    }
  };

  return (
    <Card id="accounts">
      <CardHeader>
        <CardTitle>Connected accounts</CardTitle>
        <CardDescription>
          Sign-in methods linked to this wallet. Keep at least one active.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {accounts.isPending ? (
          <p className="text-sm text-muted-foreground">Loading accounts…</p>
        ) : accounts.isError ? (
          <p className="text-sm text-muted-foreground">
            Could not load your connected accounts.
          </p>
        ) : accounts.data && accounts.data.length > 0 ? (
          <ul className="divide-y rounded-xl border">
            {accounts.data.map((account) => {
              const label = providerLabel(account.providerId);
              const isCredential = account.providerId === "credential";

              return (
                <li
                  key={account.id}
                  className="flex items-center justify-between gap-3 p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg border bg-background">
                      {isCredential ? (
                        <Mail className="size-4" aria-hidden="true" />
                      ) : (
                        renderProviderIcon(account.providerId, {
                          className: "size-4",
                        })
                      )}
                    </span>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{label}</p>
                      <p className="text-xs text-muted-foreground">
                        Connected {formatDate(account.createdAt)}
                      </p>
                    </div>
                  </div>

                  {isCredential ? (
                    <Badge variant="outline">Password</Badge>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={!canUnlink || unlinkAccount.isPending}
                      onClick={() =>
                        void handleUnlink(account.id, account.providerId)
                      }
                      title={
                        canUnlink
                          ? undefined
                          : "Add another sign-in method before disconnecting this one."
                      }
                    >
                      {unlinkAccount.isPending ? <Spinner /> : <Unlink />}
                      Disconnect
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            No sign-in methods are linked yet.
          </p>
        )}

        <p className="text-xs text-muted-foreground">
          Signing in with another Google or GitHub account that uses the same
          email links it here automatically.
        </p>
      </CardContent>
    </Card>
  );
}
