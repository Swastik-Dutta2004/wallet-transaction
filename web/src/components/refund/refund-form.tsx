"use client";

import { useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import { LoaderCircle, RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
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
import type { Payment } from "@/components/payments/types";
import { paymentQueryKeys } from "@/features/payments/use-payments";
import {
  createRefund,
  createRefundIdempotencyKey,
  getRefundErrorMessage,
  isRetryableRefundError,
  reconcileRefund,
  type BackendRefund,
} from "@/features/refunds/api";
import { paiseToRupees } from "@/lib/money";
import { RefundStatusBadge } from "./refund-status-badge";

interface RefundFormProps {
  payments: Payment[];
  hasMore: boolean;
  onLoadMore: () => Promise<void>;
  isLoadingMore: boolean;
  availableBalance: number;
  reservedBalance: number;
}

interface RefundRequest {
  paymentId: string;
  amount: number;
  reason?: string;
  idempotencyKey: string;
}

interface RefundResult {
  message: string;
  refund: BackendRefund;
  amount: number;
  currency: string;
}

const AMOUNT_PATTERN = /^\d+(?:\.\d{1,2})?$/;

const selectClassName =
  "h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-input/30";

const formatINR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

function estimatedRefundable(payment: Payment): number {
  if (payment.status !== "Success" && payment.status !== "Refunded") {
    return 0;
  }

  const alreadyRefunded = Math.max(0, payment.refund?.amount ?? 0);

  return Math.max(0, Math.round((payment.amount - alreadyRefunded) * 100) / 100);
}

export function RefundForm({
  payments,
  hasMore,
  onLoadMore,
  isLoadingMore,
  availableBalance,
  reservedBalance,
}: RefundFormProps) {
  const queryClient = useQueryClient();
  const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState(false);
  const [result, setResult] = useState<RefundResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isReconciling, setIsReconciling] = useState(false);
  const [canRetry, setCanRetry] = useState(false);
  const requestRef = useRef<RefundRequest | null>(null);
  const inFlightRef = useRef(false);

  const refundablePayments = payments.filter(
    (payment) =>
      Boolean(payment.refundablePaymentId) && estimatedRefundable(payment) > 0,
  );
  const selectedPayment =
    refundablePayments.find((payment) => payment.id === selectedPaymentId) ??
    refundablePayments[0] ??
    null;
  const estimate = selectedPayment ? estimatedRefundable(selectedPayment) : 0;

  const trimmedAmount = amount.trim();
  const value = Number(trimmedAmount);
  const amountError = !trimmedAmount
    ? "Enter a refund amount."
    : !AMOUNT_PATTERN.test(trimmedAmount)
      ? "Use a valid amount with up to two decimal places."
      : !Number.isFinite(value) || value <= 0
        ? "Amount must be greater than zero."
        : !Number.isSafeInteger(Math.round(value * 100))
          ? "Amount is too large to process."
          : Math.round(value * 100) > Math.round(estimate * 100)
            ? "Amount cannot exceed the estimated refundable amount."
            : null;
  const visibleAmountError = touched ? amountError : null;
  const isBusy = isSubmitting || isReconciling;
  const canSubmit = Boolean(selectedPayment) && !amountError && !isBusy;
  const canReconcile = Boolean(
    result?.refund.id &&
      (result.refund.status === "CREATED" ||
        result.refund.status === "PENDING" ||
        result.refund.requiresReconciliation) &&
      !isBusy,
  );

  function clearRequestState() {
    requestRef.current = null;
    setCanRetry(false);
    setResult(null);
    setError(null);
  }

  function refreshQueries() {
    return Promise.all([
      queryClient.invalidateQueries({ queryKey: paymentQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: ["wallet"] }),
      queryClient.invalidateQueries({ queryKey: ["transactions"] }),
    ]);
  }

  function updateAmount(nextAmount: string) {
    setAmount(nextAmount);
    setTouched(true);
    clearRequestState();
  }

  function updateReason(nextReason: string) {
    setReason(nextReason);
    clearRequestState();
  }

  function selectPayment(paymentId: string) {
    setSelectedPaymentId(paymentId);
    setAmount("");
    setTouched(false);
    clearRequestState();
  }

  async function handleSubmit() {
    if (inFlightRef.current) return;

    setTouched(true);

    if (!selectedPayment?.refundablePaymentId || amountError) {
      return;
    }

    const nextAmount = Number(trimmedAmount);
    const trimmedReason = reason.trim();
    let request = requestRef.current;

    if (
      !request ||
      request.paymentId !== selectedPayment.refundablePaymentId ||
      request.amount !== nextAmount ||
      request.reason !== (trimmedReason || undefined)
    ) {
      request = {
        paymentId: selectedPayment.refundablePaymentId,
        amount: nextAmount,
        ...(trimmedReason ? { reason: trimmedReason } : {}),
        idempotencyKey: createRefundIdempotencyKey(),
      };
      requestRef.current = request;
    }

    inFlightRef.current = true;
    setIsSubmitting(true);
    setError(null);
    setResult(null);
    setCanRetry(false);

    let response: Awaited<ReturnType<typeof createRefund>> | undefined;

    try {
      response = await createRefund(request);
    } catch (submitError) {
      setError(getRefundErrorMessage(submitError));
      setCanRetry(isRetryableRefundError(submitError) && requestRef.current !== null);
    } finally {
      inFlightRef.current = false;
      setIsSubmitting(false);
    }

    if (response) {
      setResult({
        message: response.message,
        refund: response.refund ?? {
          status: "PENDING",
          requiresReconciliation: response.requiresReconciliation,
        },
        amount: nextAmount,
        currency: selectedPayment.currency,
      });
      requestRef.current = null;
      setCanRetry(false);
      void refreshQueries().catch(() => undefined);
    }
  }

  async function handleReconcile() {
    const refundId = result?.refund.id;

    if (!refundId || isReconciling) return;

    setIsReconciling(true);
    setError(null);
    setCanRetry(false);

    try {
      const response = await reconcileRefund(refundId);

      setResult((current) =>
        current
          ? {
              ...current,
              message: response.message,
              refund: { ...current.refund, ...(response.refund ?? {}) },
            }
          : current,
      );
      void refreshQueries().catch(() => undefined);
    } catch (reconcileError) {
      setError(
        getRefundErrorMessage(
          reconcileError,
          "Could not check the refund status. Please try again.",
        ),
      );
    } finally {
      setIsReconciling(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Refund a payment</CardTitle>
        <CardDescription>
          Return funds to the original payment method through Razorpay.
        </CardDescription>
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

        {refundablePayments.length === 0 ? (
          <Alert>
            <AlertDescription className="space-y-3">
              <p>
                No refundable payments are available in the loaded history. Only
                successful wallet recharges can be refunded.
              </p>
              {hasMore ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void onLoadMore()}
                  disabled={isLoadingMore}
                >
                  {isLoadingMore ? (
                    <LoaderCircle className="animate-spin" aria-hidden="true" />
                  ) : null}
                  Load more payments
                </Button>
              ) : null}
            </AlertDescription>
          </Alert>
        ) : (
          <>
            <div>
              <Label htmlFor="refund-payment">Payment to refund</Label>
              <select
                id="refund-payment"
                value={selectedPayment?.id ?? ""}
                onChange={(event) => selectPayment(event.target.value)}
                className={cn(selectClassName, "mt-2")}
                disabled={isBusy}
              >
                {refundablePayments.map((payment) => (
                  <option key={payment.id} value={payment.id}>
                    {payment.orderId} · {formatINR.format(payment.amount)}
                    {payment.refund ? " (partially refunded)" : ""}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-muted-foreground">
                Estimated refundable: {formatINR.format(estimate)}. The server
                confirms the exact amount before sending money back.
              </p>
            </div>

            <div>
              <Label htmlFor="refund-amount">Refund amount in INR</Label>
              <div className="relative mt-2">
                <span
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground"
                  aria-hidden="true"
                >
                  ₹
                </span>
                <Input
                  id="refund-amount"
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={amount}
                  onChange={(event) => updateAmount(event.target.value)}
                  onBlur={() => setTouched(true)}
                  disabled={isBusy}
                  aria-invalid={Boolean(visibleAmountError)}
                  aria-describedby={
                    visibleAmountError ? "refund-amount-error" : undefined
                  }
                  className={cn(
                    "pl-7 tabular-nums",
                    visibleAmountError && "border-destructive",
                  )}
                />
              </div>
              {visibleAmountError ? (
                <p
                  id="refund-amount-error"
                  role="alert"
                  className="mt-2 text-sm text-destructive"
                >
                  {visibleAmountError}
                </p>
              ) : null}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => updateAmount(estimate.toFixed(2))}
                disabled={isBusy || estimate <= 0}
              >
                Use estimated amount
              </Button>
            </div>

            <div>
              <Label htmlFor="refund-reason">Reason (optional)</Label>
              <Input
                id="refund-reason"
                type="text"
                placeholder="e.g. Duplicate charge"
                value={reason}
                onChange={(event) => updateReason(event.target.value)}
                disabled={isBusy}
                className="mt-2"
              />
            </div>

            <div>
              <h3 className="text-sm font-medium">Refund summary</h3>
              <dl className="mt-3 divide-y rounded-xl border bg-muted/10 px-4 shadow-sm">
                <div className="flex items-start justify-between gap-4 py-3">
                  <dt className="text-sm text-muted-foreground">Payment</dt>
                  <dd className="break-all text-right font-mono text-xs font-medium">
                    {selectedPayment?.orderId}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-sm text-muted-foreground">Refund amount</dt>
                  <dd className="text-sm font-medium tabular-nums">
                    {formatINR.format(Number.isFinite(value) ? value : 0)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-sm text-muted-foreground">Destination</dt>
                  <dd className="text-right text-sm font-medium">
                    Original payment method via Razorpay
                  </dd>
                </div>
              </dl>
              <p className="mt-3 text-xs text-muted-foreground">
                This is a payment refund, not a bank withdrawal. The server
                validates ownership, refundable amount and idempotency.
              </p>
            </div>

            {result ? (
              <Alert
                variant={result.refund.status === "FAILED" ? "destructive" : "default"}
              >
                <AlertTitle>{result.message}</AlertTitle>
                <AlertDescription className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-muted-foreground">Status</span>
                    <RefundStatusBadge status={result.refund.status} />
                  </div>
                  <p>
                    Refund amount:{" "}
                    <strong className="tabular-nums">
                      {formatINR.format(
                        paiseToRupees(
                          result.refund.amount ?? Math.round(result.amount * 100),
                        ),
                      )}
                    </strong>
                  </p>
                  {result.refund.id ? (
                    <p className="break-all font-mono text-xs">
                      Refund ID: {result.refund.id}
                    </p>
                  ) : null}
                  {result.refund.failureReason ? (
                    <p>{result.refund.failureReason}</p>
                  ) : null}
                  {result.refund.requiresReconciliation ? (
                    <p>
                      The outcome is not final yet. Check the latest status with
                      Razorpay before submitting another refund.
                    </p>
                  ) : null}
                  {canReconcile ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void handleReconcile()}
                      disabled={isBusy}
                    >
                      {isReconciling ? (
                        <LoaderCircle className="animate-spin" aria-hidden="true" />
                      ) : null}
                      Check latest status
                    </Button>
                  ) : null}
                </AlertDescription>
              </Alert>
            ) : null}

            {error ? (
              <Alert variant="destructive">
                <AlertTitle>Refund could not be completed</AlertTitle>
                <AlertDescription className="space-y-3">
                  <p>{error}</p>
                  {canRetry ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void handleSubmit()}
                      disabled={isBusy}
                    >
                      Retry with the same idempotency key
                    </Button>
                  ) : null}
                  {canReconcile ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void handleReconcile()}
                      disabled={isBusy}
                    >
                      Check status again
                    </Button>
                  ) : null}
                </AlertDescription>
              </Alert>
            ) : null}

            {isSubmitting ? (
              <p role="status" className="text-sm text-muted-foreground">
                Submitting refund to the server...
              </p>
            ) : null}

            <Button
              type="button"
              onClick={() => void handleSubmit()}
              disabled={!canSubmit}
              className="w-full sm:w-auto"
            >
              {isSubmitting ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : (
                <RotateCcw aria-hidden="true" />
              )}
              {isSubmitting ? "Submitting refund..." : "Request refund"}
            </Button>
            <p className="text-xs text-muted-foreground">
              Failed requests can be retried safely with the same idempotency
              key. Changing the payment, amount, or reason starts a new request.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
