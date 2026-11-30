"use client";

import { cn } from "cn";
import { ArrowRight, Landmark } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface WithdrawFormProps {
  availableBalance: number;
  reservedBalance: number;
}

const quickAmounts = [1000, 5000, 10000, 25000];

const savedAccounts = [
  {
    id: "hdfc",
    bank: "HDFC Bank",
    maskedNumber: "•••• 4218",
    ifsc: "HDFC0001234",
    holder: "Aarav Sharma",
  },
  {
    id: "icici",
    bank: "ICICI Bank",
    maskedNumber: "•••• 8802",
    ifsc: "ICIC0000456",
    holder: "Aarav Sharma",
  },
] as const;

type AccountId = (typeof savedAccounts)[number]["id"];

const formatINR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

function parseAmount(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function getValidationError(
  amount: string,
  value: number,
  availableBalance: number,
) {
  if (!amount.trim()) return "Enter an amount to withdraw.";
  if (!Number.isFinite(value) || value <= 0) {
    return "Amount must be greater than zero.";
  }
  if (value > availableBalance) {
    return "Amount cannot exceed available balance.";
  }
  return null;
}

export function WithdrawForm({
  availableBalance,
  reservedBalance,
}: WithdrawFormProps) {
  const [amount, setAmount] = useState("");
  const [selectedAccountId, setSelectedAccountId] = useState<AccountId>("hdfc");
  const [touched, setTouched] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const value = parseAmount(amount);
  const validationError = getValidationError(amount, value, availableBalance);
  const visibleError = touched ? validationError : null;
  const canSubmit = Boolean(amount.trim()) && !validationError;
  const selectedAccount =
    savedAccounts.find((account) => account.id === selectedAccountId) ??
    savedAccounts[0];

  function updateAmount(nextAmount: string) {
    setAmount(nextAmount);
    setTouched(true);
    setMessage(null);
  }

  function handleWithdraw() {
    if (!canSubmit) {
      setTouched(true);
      return;
    }

    setMessage(
      `${formatINR.format(value)} withdrawal preview to ${selectedAccount.bank} ${selectedAccount.maskedNumber} is ready. No money was moved.`,
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Withdraw money</CardTitle>
        <CardDescription>Preview a transfer to a saved bank account.</CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border bg-muted/20 p-4 shadow-sm">
            <p className="text-xs text-muted-foreground">Available balance</p>
            <p className="mt-1 font-heading text-xl font-semibold tabular-nums">
              {formatINR.format(availableBalance)}
            </p>
          </div>
          <div className="rounded-xl border bg-muted/20 p-4 shadow-sm">
            <p className="text-xs text-muted-foreground">Reserved balance</p>
            <p className="mt-1 font-heading text-xl font-semibold tabular-nums">
              {formatINR.format(reservedBalance)}
            </p>
          </div>
        </div>

        <div>
          <Label htmlFor="withdraw-amount">Withdrawal amount in INR</Label>
          <div className="relative mt-2">
            <span
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground"
              aria-hidden="true"
            >
              ₹
            </span>
            <Input
              id="withdraw-amount"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              placeholder="0.00"
              value={amount}
              onChange={(event) => updateAmount(event.target.value)}
              onBlur={() => setTouched(true)}
              aria-invalid={Boolean(visibleError)}
              aria-describedby={visibleError ? "withdraw-amount-error" : undefined}
              className={cn(
                "pl-7 tabular-nums",
                visibleError && "border-destructive",
              )}
            />
          </div>
          {visibleError ? (
            <p
              id="withdraw-amount-error"
              role="alert"
              className="mt-2 text-sm text-destructive"
            >
              {visibleError}
            </p>
          ) : null}
        </div>

        <div>
          <span className="text-xs text-muted-foreground">Quick amounts</span>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {quickAmounts.map((quickAmount) => (
              <Button
                key={quickAmount}
                type="button"
                variant="outline"
                size="sm"
                aria-pressed={value === quickAmount}
                onClick={() => updateAmount(String(quickAmount))}
                className={cn(
                  "tabular-nums",
                  value === quickAmount &&
                    "border-primary bg-primary text-primary-foreground",
                )}
              >
                {formatINR.format(quickAmount)}
              </Button>
            ))}
          </div>
        </div>

        <fieldset>
          <legend className="text-xs text-muted-foreground">Saved bank account</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {savedAccounts.map((account) => (
              <button
                key={account.id}
                type="button"
                aria-pressed={selectedAccountId === account.id}
                onClick={() => {
                  setSelectedAccountId(account.id);
                  setMessage(null);
                }}
                className={cn(
                  "flex items-start gap-3 rounded-xl border px-3 py-3 text-left transition-colors",
                  selectedAccountId === account.id
                    ? "border-primary bg-primary/5"
                    : "hover:bg-muted",
                )}
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-md bg-secondary text-secondary-foreground">
                  <Landmark className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium">
                    {account.bank} {account.maskedNumber}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                    {account.holder} · {account.ifsc}
                  </span>
                </span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Saved accounts are illustrative preview data only.
          </p>
        </fieldset>

        <div>
          <h3 className="text-sm font-medium">Withdrawal summary</h3>
          <dl className="mt-3 divide-y rounded-xl border bg-muted/10 px-4 shadow-sm">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-sm text-muted-foreground">Amount</dt>
              <dd className="text-sm font-medium tabular-nums">
                {formatINR.format(value)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-sm text-muted-foreground">Processing fee</dt>
              <dd className="text-sm font-medium tabular-nums">
                {formatINR.format(0)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-sm text-muted-foreground">Destination</dt>
              <dd className="text-right text-sm font-medium">
                {selectedAccount.bank} {selectedAccount.maskedNumber}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-sm text-muted-foreground">Estimated arrival</dt>
              <dd className="text-sm font-medium">1–2 business days</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-sm text-muted-foreground">Total debit</dt>
              <dd className="font-heading text-base font-semibold tabular-nums">
                {formatINR.format(value)}
              </dd>
            </div>
          </dl>
        </div>

        {message ? (
          <p
            role="status"
            className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground"
          >
            {message}
          </p>
        ) : null}

        <Button
          type="button"
          disabled={!canSubmit}
          onClick={handleWithdraw}
          className="w-full sm:w-auto"
        >
          Withdraw Money
          <ArrowRight aria-hidden="true" />
        </Button>
      </CardContent>
    </Card>
  );
}
