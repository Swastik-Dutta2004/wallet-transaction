"use client";

import {
  useChangePassword,
  useListAccounts,
  useListSessions,
  useRevokeOtherSessions,
  useRevokeSession,
} from "@better-auth-ui/react";
import { KeyRound, Laptop, LogOut, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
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
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/lib/auth-client";
import { describeDevice, errorMessage, formatDateTime } from "./helpers";

interface SecuritySettingsProps {
  currentSessionToken: string | null;
}

export function SecuritySettings({
  currentSessionToken,
}: SecuritySettingsProps) {
  const accounts = useListAccounts(authClient);
  const sessions = useListSessions(authClient);
  const changePassword = useChangePassword(authClient);
  const revokeSession = useRevokeSession(authClient);
  const revokeOtherSessions = useRevokeOtherSessions(authClient);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const hasPassword =
    accounts.data?.some((account) => account.providerId === "credential") ??
    false;
  const otherSessions =
    sessions.data?.filter(
      (session) => session.token !== currentSessionToken
    ) ?? [];

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (newPassword.length < 8) {
      toast.error("Your new password needs at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("The new passwords do not match.");
      return;
    }

    try {
      await changePassword.mutateAsync({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password changed. Other devices were signed out.");
    } catch (error) {
      toast.error(errorMessage(error, "Could not change your password."));
    }
  };

  const handleRevoke = async (token: string) => {
    try {
      await revokeSession.mutateAsync({ token });
      toast.success("Session signed out.");
    } catch (error) {
      toast.error(errorMessage(error, "Could not sign out that session."));
    }
  };

  const handleRevokeOthers = async () => {
    try {
      await revokeOtherSessions.mutateAsync();
      toast.success("Other devices signed out.");
    } catch (error) {
      toast.error(
        errorMessage(error, "Could not sign out your other sessions.")
      );
    }
  };

  return (
    <Card id="security">
      <CardHeader>
        <CardTitle>Security</CardTitle>
        <CardDescription>
          Manage your password and the devices signed in to your wallet.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-8">
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="size-4 text-muted-foreground" aria-hidden="true" />
            <h3 className="text-sm font-medium">Password</h3>
          </div>

          {accounts.isPending ? (
            <p className="text-sm text-muted-foreground">Checking sign-in methods…</p>
          ) : hasPassword ? (
            <form className="space-y-4" onSubmit={handlePasswordSubmit}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="current-password">
                    Current password
                  </FieldLabel>
                  <Input
                    id="current-password"
                    name="current-password"
                    type="password"
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                  />
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="new-password">New password</FieldLabel>
                    <Input
                      id="new-password"
                      name="new-password"
                      type="password"
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                    />
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="confirm-password">
                      Confirm new password
                    </FieldLabel>
                    <Input
                      id="confirm-password"
                      name="confirm-password"
                      type="password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                    />
                  </Field>
                </div>
              </FieldGroup>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  disabled={changePassword.isPending}
                  aria-busy={changePassword.isPending}
                >
                  {changePassword.isPending ? <Spinner /> : null}
                  Update password
                </Button>
              </div>
            </form>
          ) : (
            <p className="rounded-xl border bg-muted/40 p-3 text-sm text-muted-foreground">
              You sign in with a connected Google or GitHub account, so this
              wallet does not have a password to change. Manage your sign-in
              methods in Connected accounts.
            </p>
          )}
        </section>

        <Separator />

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Laptop className="size-4 text-muted-foreground" aria-hidden="true" />
              <h3 className="text-sm font-medium">Active sessions</h3>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={
                otherSessions.length === 0 || revokeOtherSessions.isPending
              }
              onClick={() => void handleRevokeOthers()}
              aria-busy={revokeOtherSessions.isPending}
            >
              {revokeOtherSessions.isPending ? <Spinner /> : <LogOut />}
              Sign out other devices
            </Button>
          </div>

          {sessions.isPending ? (
            <p className="text-sm text-muted-foreground">Loading sessions…</p>
          ) : sessions.isError ? (
            <p className="text-sm text-muted-foreground">
              Could not load your active sessions.
            </p>
          ) : sessions.data && sessions.data.length > 0 ? (
            <ul className="space-y-2">
              {sessions.data.map((session) => {
                const current = session.token === currentSessionToken;

                return (
                  <li
                    key={session.id}
                    className="flex items-start justify-between gap-3 rounded-xl border p-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <ShieldCheck
                          className="size-4 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <p className="truncate text-sm font-medium">
                          {describeDevice(session.userAgent)}
                        </p>
                        {current ? (
                          <Badge variant="secondary">This device</Badge>
                        ) : null}
                      </div>

                      <p className="text-xs text-muted-foreground">
                        {session.ipAddress || "Unknown address"} · Signed in{" "}
                        {formatDateTime(session.createdAt)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Expires {formatDateTime(session.expiresAt)}
                      </p>
                    </div>

                    {current ? null : (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={revokeSession.isPending}
                        onClick={() => void handleRevoke(session.token)}
                      >
                        Sign out
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              No active sessions were found.
            </p>
          )}
        </section>
      </CardContent>
    </Card>
  );
}
