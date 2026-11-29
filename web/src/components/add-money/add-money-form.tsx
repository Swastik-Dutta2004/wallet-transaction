"use client";

import { cn } from "cn";
import { ArrowRight, CreditCard, Landmark, Smartphone } from "lucide-react";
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

type PaymentMethod = "upi" | "cards" | "netbanking";

interface AddMoneyFormProps {
  currentBalance: number;
}

const quickAmounts = [1000, 5000, 10000, 25000];

const paymentMethods = [
  { id: "upi", label: "UPI", hint: "Illustrative UPI ID", icon: Smartphone },
  { id: "cards", label: "Cards", hint: "Debit or credit card", icon: CreditCard },
  { id: "netbanking", label: "Net Banking", hint: "Bank account transfer", icon: Landmark },
] as const;

const formatINR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

function parseAmount(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function AddMoneyForm({ currentBalance }: AddMoneyFormProps) {
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [message, setMessage] = useState<string | null>(null);

  const value = parseAmount(amount);
  const isValid = value > 0;
  const selectedMethod =
    paymentMethods.find((method) => method.id === paymentMethod) ??
    paymentMethods[0];

  function updateAmount(nextAmount: string) {
    setAmount(nextAmount);
    setMessage(null);
  }

  function selectMethod(method: PaymentMethod) {
    setPaymentMethod(method);
    setMessage(null);
  }

  function handleContinue() {
    if (!isValid) return;

    setMessage(
      `${formatINR.format(value)} payment preview via ${selectedMethod.label} is ready. No payment gateway was opened.`,
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add money</CardTitle>
        <CardDescription>Preview a deposit into your wallet.</CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
          <div>
            <p className="text-xs text-muted-foreground">Current wallet balance</p>
            <p className="mt-1 font-heading text-2xl font-semibold tabular-nums">
              {formatINR.format(currentBalance)}
            </p>
          </div>
          <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
            INR wallet
          </span>
        </div>

        <div>
          <Label htmlFor="add-money-amount">Amount in INR</Label>
          <div className="relative mt-2">
            <span
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground"
              aria-hidden="true"
            >
              ₹
            </span>
            <Input
              id="add-money-amount"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              placeholder="0.00"
              value={amount}
              onChange={(event) => updateAmount(event.target.value)}
              className="pl-7 tabular-nums"
            />
          </div>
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
                aria-pressed={isValid && value === quickAmount}
                onClick={() => updateAmount(String(quickAmount))}
                className={cn(
                  "tabular-nums",
                  isValid &&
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
          <legend className="text-xs text-muted-foreground">Payment method</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {paymentMethods.map((method) => {
              const Icon = method.icon;

              return (
                <button
                  key={method.id}
                  type="button"
                  aria-pressed={paymentMethod === method.id}
                  onClick={() => selectMethod(method.id)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border px-3 py-3 text-left transition-colors",
                    paymentMethod === method.id
                      ? "border-primary bg-primary/5"
                      : "hover:bg-muted",
                  )}
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-md bg-secondary text-secondary-foreground">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">{method.label}</span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                      {method.hint}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Methods are illustrative preview options only.
          </p>
        </fieldset>

        <div>
          <h3 className="text-sm font-medium">Payment summary</h3>
          <dl className="mt-3 divide-y rounded-xl border px-4">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-sm text-muted-foreground">Amount</dt>
              <dd className="text-sm font-medium tabular-nums">
                {formatINR.format(value)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-sm text-muted-foreground">Convenience fee</dt>
              <dd className="text-sm font-medium tabular-nums">
                {formatINR.format(0)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-sm text-muted-foreground">Payment method</dt>
              <dd className="text-sm font-medium">{selectedMethod.label}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-sm text-muted-foreground">Total payable</dt>
              <dd className="font-heading text-base font-semibold tabular-nums">
                {formatINR.format(value)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-sm text-muted-foreground">Balance after add</dt>
              <dd className="text-sm font-medium tabular-nums">
                {formatINR.format(currentBalance + value)}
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
          disabled={!isValid}
          onClick={handleContinue}
          className="w-full sm:w-auto"
        >
          Continue to Payment
          <ArrowRight aria-hidden="true" />
        </Button>
      </CardContent>
    </Card>
  );
}
