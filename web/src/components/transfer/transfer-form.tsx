"use client";

import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, LoaderCircle, Search, UserRound } from "lucide-react";
import { useRef, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { transactionQueryKeys } from "@/features/transactions/use-transactions";
import {
  createTransferIdempotencyKey,
  getRecipientLookupErrorMessage,
  getTransferErrorMessage,
  lookupRecipient,
  transferMoney,
  type WalletRecipient,
} from "@/features/wallet/api";
import { walletQueryKeys } from "@/features/wallet/use-wallet";
import { paiseToRupees } from "@/lib/money";

interface TransferFormProps {
  availableBalance: number;
  currency: string;
}

const AMOUNT_PATTERN = /^\d+(?:\.\d{1,2})?$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const formatCurrency = (amount: number, currency: string) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);

function parseAmount(value: string) {
  const trimmed = value.trim();
  if (!trimmed || !AMOUNT_PATTERN.test(trimmed)) return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  if (!Number.isSafeInteger(Math.round(parsed * 100))) return null;
  return parsed;
}

export function TransferForm({ availableBalance, currency }: TransferFormProps) {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [recipient, setRecipient] = useState<WalletRecipient | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [isLookingUp, setIsLookingUp] = useState(false);

  const [amount, setAmount] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [touchedAmount, setTouchedAmount] = useState(false);
  const inFlightRef = useRef(false);
  const idempotencyKeyRef = useRef<string | null>(null);

  const normalizedEmail = email.trim().toLowerCase();
  const emailError =
    !normalizedEmail
      ? "Enter the recipient's email address."
      : !EMAIL_PATTERN.test(normalizedEmail)
        ? "Enter a valid email address."
        : null;

  const parsedAmount = parseAmount(amount);
  const amountError = !amount.trim()
    ? "Enter an amount to transfer."
    : !AMOUNT_PATTERN.test(amount.trim())
      ? "Use a valid amount with up to two decimal places."
      : parsedAmount === null
        ? "Amount must be greater than zero."
        : Math.round(parsedAmount * 100) > Math.round(availableBalance * 100)
          ? "Amount cannot exceed your available balance."
          : null;

  function resetTransferState() {
    setAmount("");
    setTouchedAmount(false);
    setSubmitError(null);
    setSuccessMessage(null);
    idempotencyKeyRef.current = null;
  }

  function handleEmailChange(nextEmail: string) {
    setEmail(nextEmail);
    setLookupError(null);
    setRecipient(null);
    resetTransferState();
  }

  async function handleLookup() {
    if (isLookingUp) return;
    if (emailError) {
      setLookupError(emailError);
      return;
    }

    setIsLookingUp(true);
    setLookupError(null);
    setRecipient(null);
    setSuccessMessage(null);
    setSubmitError(null);

    try {
      const { recipient: foundRecipient } = await lookupRecipient(normalizedEmail);
      setRecipient(foundRecipient);
    } catch (error) {
      setLookupError(getRecipientLookupErrorMessage(error));
    } finally {
      setIsLookingUp(false);
    }
  }

  async function handleSubmit() {
    if (inFlightRef.current) return;
    setTouchedAmount(true);
    setSubmitError(null);
    setSuccessMessage(null);

    if (!recipient || amountError || parsedAmount === null) {
      return;
    }

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = createTransferIdempotencyKey();
    }

    inFlightRef.current = true;
    setIsSubmitting(true);

    try {
      const response = await transferMoney({
        receiverId: recipient.id,
        amount: parsedAmount,
        idempotencyKey: idempotencyKeyRef.current,
      });

      const transferredAmount = formatCurrency(
        paiseToRupees(response.transfer.amount),
        response.transfer.currency || currency,
      );

      setSuccessMessage(
        `${transferredAmount} sent to ${recipient.name} (${recipient.email}).`,
      );
      setEmail("");
      setRecipient(null);
      setAmount("");
      setTouchedAmount(false);
      idempotencyKeyRef.current = null;

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: walletQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: transactionQueryKeys.all }),
      ]);
    } catch (error) {
      setSubmitError(getTransferErrorMessage(error));
      // Keep the same idempotency key for retries of the same attempt.
    } finally {
      inFlightRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Transfer money</CardTitle>
        <CardDescription>
          Find a recipient by email, confirm their details, then send money from
          your available balance.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted/20 p-4 shadow-sm">
          <div>
            <p className="text-xs text-muted-foreground">Available balance</p>
            <p className="mt-1 font-heading text-2xl font-semibold tabular-nums">
              {formatCurrency(availableBalance, currency)}
            </p>
          </div>
          <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
            {currency} wallet
          </span>
        </div>

        <div className="space-y-3">
          <div>
            <Label htmlFor="transfer-email">Recipient email</Label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <Input
                id="transfer-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="name@example.com"
                value={email}
                onChange={(event) => handleEmailChange(event.target.value)}
                disabled={isLookingUp || isSubmitting}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => void handleLookup()}
                disabled={isLookingUp || isSubmitting}
                className="sm:w-auto"
              >
                {isLookingUp ? (
                  <LoaderCircle className="animate-spin" aria-hidden="true" />
                ) : (
                  <Search aria-hidden="true" />
                )}
                {isLookingUp ? "Finding..." : "Find recipient"}
              </Button>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              We only confirm a recipient when they can receive transfers.
            </p>
          </div>

          {lookupError ? (
            <Alert variant="destructive">
              <AlertTitle>Could not confirm recipient</AlertTitle>
              <AlertDescription>{lookupError}</AlertDescription>
            </Alert>
          ) : null}

          {recipient ? (
            <div className="rounded-xl border bg-emerald-500/5 p-4">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                  <UserRound className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium">Recipient confirmed</p>
                  <p className="mt-1 text-sm">{recipient.name}</p>
                  <p className="text-xs text-muted-foreground break-all">
                    {recipient.email}
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <div>
          <Label htmlFor="transfer-amount">Amount in {currency}</Label>
          <div className="relative mt-2">
            <span
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground"
              aria-hidden="true"
            >
              ₹
            </span>
            <Input
              id="transfer-amount"
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value);
                setSubmitError(null);
                setSuccessMessage(null);
                idempotencyKeyRef.current = null;
              }}
              onBlur={() => setTouchedAmount(true)}
              disabled={!recipient || isSubmitting}
              aria-invalid={Boolean(touchedAmount && amountError && recipient)}
              className="pl-7 tabular-nums"
            />
          </div>
          {touchedAmount && recipient && amountError ? (
            <p className="mt-2 text-xs text-destructive">{amountError}</p>
          ) : (
            <p className="mt-2 text-xs text-muted-foreground">
              Transfers use your available balance. The server confirms the final
              balance and records the transfer.
            </p>
          )}
        </div>

        {successMessage ? (
          <Alert>
            <CheckCircle2 className="text-emerald-600" aria-hidden="true" />
            <AlertTitle>Transfer sent</AlertTitle>
            <AlertDescription>{successMessage}</AlertDescription>
          </Alert>
        ) : null}

        {submitError ? (
          <Alert variant="destructive">
            <AlertTitle>Transfer failed</AlertTitle>
            <AlertDescription>{submitError}</AlertDescription>
          </Alert>
        ) : null}

        <Button
          type="button"
          onClick={() => void handleSubmit()}
          disabled={!recipient || isSubmitting}
          className="w-full sm:w-auto"
        >
          {isSubmitting ? (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          ) : (
            <ArrowRight aria-hidden="true" />
          )}
          {isSubmitting ? "Sending transfer..." : "Send money"}
        </Button>
      </CardContent>
    </Card>
  );
}
