"use client";

import { useUpdateUser } from "@better-auth-ui/react";
import { BadgeCheck, MailCheck, ShieldQuestion } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/lib/auth-client";
import type { AuthUser } from "@/types/auth";
import { errorMessage, formatDate, initialsOf } from "./helpers";

interface ProfileSettingsProps {
  user: AuthUser;
  emailVerified: boolean;
  createdAt?: Date | string | null;
}

export function ProfileSettings({
  user,
  emailVerified,
  createdAt,
}: ProfileSettingsProps) {
  const [name, setName] = useState(user.name);
  const updateUser = useUpdateUser(authClient);

  const trimmedName = name.trim();
  const dirty = trimmedName !== user.name;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (trimmedName.length < 2) {
      toast.error("Your name needs at least 2 characters.");
      return;
    }

    if (!dirty) {
      return;
    }

    try {
      await updateUser.mutateAsync({ name: trimmedName });
      toast.success("Profile updated.");
    } catch (error) {
      toast.error(errorMessage(error, "Could not update your profile."));
    }
  };

  return (
    <Card id="profile">
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>
          This is the name and picture shown across your wallet workspace.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-6">
          <div className="flex flex-wrap items-center gap-4">
            <span className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-secondary text-lg font-semibold text-secondary-foreground ring-1 ring-border">
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.image}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 size-full object-cover"
                />
              ) : (
                initialsOf(user.name)
              )}
            </span>

            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-base font-medium">
                  {user.name || "Wallet user"}
                </p>
                {user.role ? (
                  <Badge variant="secondary" className="capitalize">
                    {user.role}
                  </Badge>
                ) : null}
              </div>

              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <MailCheck className="size-3.5" aria-hidden="true" />
                <span className="truncate">{user.email}</span>
              </p>

              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                {emailVerified ? (
                  <>
                    <BadgeCheck
                      className="size-3.5 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    Email verified
                  </>
                ) : (
                  <>
                    <ShieldQuestion
                      className="size-3.5 text-amber-600 dark:text-amber-400"
                      aria-hidden="true"
                    />
                    Email not verified
                  </>
                )}
              </p>
            </div>
          </div>

          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="profile-name">Display name</FieldLabel>
              <Input
                id="profile-name"
                name="name"
                autoComplete="name"
                maxLength={80}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="profile-email">Email</FieldLabel>
              <Input
                id="profile-email"
                name="email"
                type="email"
                value={user.email}
                disabled
                readOnly
              />
              <p className="text-xs text-muted-foreground">
                Your email is managed by your sign-in provider and cannot be
                changed here.
              </p>
            </Field>
          </FieldGroup>

          {createdAt ? (
            <p className="text-xs text-muted-foreground">
              Member since {formatDate(createdAt)}
            </p>
          ) : null}
        </CardContent>

        <CardFooter className="justify-end">
          <Button
            type="submit"
            disabled={!dirty || updateUser.isPending}
            aria-busy={updateUser.isPending}
          >
            {updateUser.isPending ? <Spinner /> : null}
            Save changes
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
