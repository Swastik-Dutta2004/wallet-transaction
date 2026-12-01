"use client";

import { ArrowLeftRight, Plus, RotateCcw } from "lucide-react";
import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const actions = [
  { label: "Add Money", icon: Plus, hint: "Add money form would open here." },
  { label: "Transfer", icon: ArrowLeftRight, hint: "Transfer form would open here." },
  {
    label: "Refund",
    icon: RotateCcw,
    hint: "Open the Refund page to refund a successful payment.",
  },
] as const;

export function QuickActions() {
  const [hint, setHint] = useState<string | null>(null);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick actions</CardTitle>
        <CardDescription>Move money without leaving the dashboard.</CardDescription>
      </CardHeader>

      <CardContent>
        <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1">
          {actions.map(({ label, icon: Icon, hint: actionHint }) => (
            <button
              key={label}
              type="button"
              onClick={() => setHint(actionHint)}
              className="flex items-center gap-3 rounded-lg border px-3 py-3 text-left text-sm font-medium transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="grid size-8 place-items-center rounded-md bg-secondary text-secondary-foreground">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              {label}
            </button>
          ))}
        </div>

        {hint ? (
          <p className="mt-4 rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground" role="status">
            {hint}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
