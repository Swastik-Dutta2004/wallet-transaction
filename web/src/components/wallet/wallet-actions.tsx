"use client";

import { cn } from "cn";
import { ArrowLeftRight, Plus, WalletMinimal } from "lucide-react";
import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MoneyDialog } from "./money-dialog";

type ActionId = "add" | "transfer" | "withdraw";

interface WalletAction {
  id: ActionId;
  label: string;
  hint: string;
  icon: typeof Plus;
  dialogTitle: string;
  dialogDescription: string;
}

const actions: WalletAction[] = [
  {
    id: "add",
    label: "Add Money",
    hint: "Move funds into this wallet.",
    icon: Plus,
    dialogTitle: "Add money",
    dialogDescription: "Enter an amount to preview adding money to this wallet.",
  },
  {
    id: "transfer",
    label: "Transfer",
    hint: "Send funds to another wallet.",
    icon: ArrowLeftRight,
    dialogTitle: "Transfer money",
    dialogDescription: "Enter an amount to preview a wallet transfer.",
  },
  {
    id: "withdraw",
    label: "Withdraw",
    hint: "Move funds out of this wallet.",
    icon: WalletMinimal,
    dialogTitle: "Withdraw money",
    dialogDescription: "Enter an amount to preview a withdrawal.",
  },
];

const formatINR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

function formatPreviewAmount(amount: string) {
  const parsed = Number(amount);
  if (Number.isFinite(parsed) && parsed > 0) {
    return formatINR.format(parsed);
  }
  return `₹${amount}`;
}

export function WalletActions() {
  const [activeAction, setActiveAction] = useState<WalletAction | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Wallet actions</CardTitle>
        <CardDescription>Choose what you want to do.</CardDescription>
      </CardHeader>

      <CardContent>
        <div className="grid gap-2">
          {actions.map((action) => {
            const Icon = action.icon;

            return (
              <button
                key={action.id}
                type="button"
                onClick={() => {
                  setMessage(null);
                  setActiveAction(action);
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg border px-3 py-3 text-left text-sm font-medium transition-colors",
                  "hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
                )}
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-md bg-secondary text-secondary-foreground">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block">{action.label}</span>
                  <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                    {action.hint}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {message ? (
          <p
            role="status"
            className="mt-4 rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground"
          >
            {message}
          </p>
        ) : null}
      </CardContent>

      {activeAction ? (
        <MoneyDialog
          open
          title={activeAction.dialogTitle}
          description={activeAction.dialogDescription}
          actionLabel="Continue"
          onClose={() => setActiveAction(null)}
          onContinue={(amount) => {
            setMessage(
              `${activeAction.label} preview for ${formatPreviewAmount(amount)} is ready. No money was moved.`,
            );
            setActiveAction(null);
          }}
        />
      ) : null}
    </Card>
  );
}
