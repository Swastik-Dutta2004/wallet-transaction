"use client";

import { ArrowLeftRight, Plus, RotateCcw } from "lucide-react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const actions = [
  {
    label: "Add Money",
    href: "/add-money",
    icon: Plus,
    hint: "Top up your wallet balance.",
  },
  {
    label: "Transfer",
    href: "/transfer",
    icon: ArrowLeftRight,
    hint: "Send money to another wallet.",
  },
  {
    label: "Refund",
    href: "/refund",
    icon: RotateCcw,
    hint: "Refund a successful payment.",
  },
] as const;

export function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick actions</CardTitle>
        <CardDescription>Move money without leaving the dashboard.</CardDescription>
      </CardHeader>

      <CardContent>
        <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1">
          {actions.map(({ label, icon: Icon, href, hint }) => (
            <Link
              key={label}
              href={href}
              className="flex items-center gap-3 rounded-lg border px-3 py-3 text-left text-sm font-medium transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="grid size-8 place-items-center rounded-md bg-secondary text-secondary-foreground">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block">{label}</span>
                <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                  {hint}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
