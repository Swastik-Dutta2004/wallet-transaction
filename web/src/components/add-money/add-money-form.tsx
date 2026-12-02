"use client";

import { useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import {
  ArrowRight,
  CreditCard,
  Landmark,
  LoaderCircle,
  Smartphone,
} from "lucide-react";
import { useRef, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import {
  createRazorpayOrder,
  getAddMoneyErrorMessage,
  getPaymentStatus,
  verifyRazorpayPayment,
  type RazorpayOrder,
  type VerifyPaymentRequest,
} from "@/features/add-money/api";
import {
  loadRazorpayCheckout,
  type RazorpayCheckoutMethod,
} from "@/lib/razorpay";
import { paiseToRupees } from "@/lib/money";

type PaymentMethod = "upi" | "cards" | "netbanking";

interface AddMoneyFormProps {
  currentBalance: number;
  userName: string;
  userEmail: string;
}

const quickAmounts = [1000, 5000, 10000, 25000];

const paymentMethods = [
  { id: "upi", label: "UPI", hint: "Pay with UPI in Checkout", icon: Smartphone },
  { id: "cards", label: "Cards", hint: "Debit or credit card", icon: CreditCard },
  {
    id: "netbanking",
    label: "Net Banking",
    hint: "Pay through your bank",
    icon: Landmark,
  },
] as const;

const checkoutMethodByPaymentMethod: Record<
  PaymentMethod,
  RazorpayCheckoutMethod
> = {
  upi: "upi",
  cards: "card",
  netbanking: "netbanking",
};

const formatINR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

function parseAmount(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function roundToPaise(value: number) {
  return Math.round(value * 100) / 100;
}

function hasMoreThanTwoDecimals(value: number) {
  return Math.abs(value * 100 - Math.round(value * 100)) > 1e-6;
}

function createIdempotencyKey() {
  const cryptoApi = globalThis.crypto;

  if (typeof cryptoApi.randomUUID === "function") {
    return cryptoApi.randomUUID();
  }

  const bytes = new Uint8Array(16);
  cryptoApi.getRandomValues(bytes);

  return `add-money-${Array.from(bytes, (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("")}`;
}

export function AddMoneyForm({
  currentBalance,
  userName,
  userEmail,
}: AddMoneyFormProps) {
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [pendingVerification, setPendingVerification] = useState(false);
  const inFlightRef = useRef(false);
  const idempotencyKeyRef = useRef<string | null>(null);
  const orderRef = useRef<RazorpayOrder | null>(null);
  const razorpayKeyIdRef = useRef<string | null>(null);
  const pendingVerificationOrderIdRef = useRef<string | null>(null);

  const rawValue = parseAmount(amount);
  const value = roundToPaise(rawValue);
  const hasInvalidPrecision = hasMoreThanTwoDecimals(rawValue);
  const isValid = value > 0 && !hasInvalidPrecision;
  const showAmountError = amount.length > 0 && !isValid;
  const selectedMethod =
    paymentMethods.find((method) => method.id === paymentMethod) ??
    paymentMethods[0];

  function resetPaymentState() {
    idempotencyKeyRef.current = null;
    orderRef.current = null;
    razorpayKeyIdRef.current = null;
  }

  function markPendingVerification(orderId: string | null) {
    pendingVerificationOrderIdRef.current = orderId;
    setPendingVerification(Boolean(orderId));
  }

  async function refreshQueries() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["wallet"] }),
      queryClient.invalidateQueries({ queryKey: ["transactions"] }),
    ]);
  }

  async function reconcileOrder(orderId: string, paymentId?: string) {
    setMessage("Checking payment status with the server...");
    setErrorMessage(null);

    try {
      const { payment } = await getPaymentStatus(orderId);

      if (payment.status === "SUCCESS") {
        await refreshQueries();
        const paymentLabel = paymentId ? ` ${paymentId}` : "";

        setMessage(
          `${formatINR.format(paiseToRupees(payment.amount))} payment${paymentLabel} was verified by the server. Your wallet balance has been refreshed.`,
        );
        setErrorMessage(null);
        markPendingVerification(null);
        resetPaymentState();
        return;
      }

      if (payment.status === "FAILED") {
        markPendingVerification(null);
        resetPaymentState();
        setMessage(null);
        setErrorMessage(
          "The payment was recorded as failed. You can try again with a new order.",
        );
        return;
      }

      markPendingVerification(orderId);
      setMessage(null);
      setErrorMessage(
        "The payment is still being processed. Check the status again before paying again.",
      );
    } catch (error) {
      markPendingVerification(orderId);
      setMessage(null);
      setErrorMessage(
        `Payment status could not be confirmed. Do not pay again until it is checked. ${getAddMoneyErrorMessage(error, "Try again in a moment.")}`,
      );
    }
  }

  async function settleVerifiedPayment(
    payload: VerifyPaymentRequest,
    orderId: string,
  ) {
    setMessage(
      "Payment received. Verifying with the server before crediting your wallet...",
    );

    try {
      const verification = await verifyRazorpayPayment(payload);

      await refreshQueries();
      markPendingVerification(null);
      resetPaymentState();
      setErrorMessage(null);

      if (verification.payment) {
        setMessage(
          `${formatINR.format(paiseToRupees(verification.payment.amount))} added successfully. Payment ${verification.payment.paymentId} was verified by the server.`,
        );
      } else {
        setMessage(
          `Payment ${payload.razorpay_payment_id} was already verified by the server. Your wallet balance has been refreshed.`,
        );
      }
    } catch (error) {
      await reconcileOrder(orderId, payload.razorpay_payment_id);
    }
  }

  function updateAmount(nextAmount: string) {
    setAmount(nextAmount);
    setMessage(null);
    setErrorMessage(null);
    resetPaymentState();
  }

  function selectMethod(method: PaymentMethod) {
    setPaymentMethod(method);
    setMessage(null);
    setErrorMessage(null);
  }

  async function handleContinue() {
    if (inFlightRef.current) return;

    if (pendingVerificationOrderIdRef.current) {
      inFlightRef.current = true;
      setIsSubmitting(true);
      setMessage("Checking payment status with the server...");
      setErrorMessage(null);

      try {
        await reconcileOrder(pendingVerificationOrderIdRef.current);
      } finally {
        inFlightRef.current = false;
        setIsSubmitting(false);
        setIsCheckoutOpen(false);
      }

      return;
    }

    if (!isValid) return;

    inFlightRef.current = true;
    setIsSubmitting(true);
    setMessage(null);
    setErrorMessage(null);

    try {
      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current = createIdempotencyKey();
      }

      let order = orderRef.current;
      let razorpayKeyId = razorpayKeyIdRef.current;

      if (!order) {
        const { order: createdOrder, keyId } = await createRazorpayOrder({
          amount: value,
          idempotencyKey: idempotencyKeyRef.current,
        });

        if (!keyId) {
          setErrorMessage(
            "Razorpay public key is not configured on the server.",
          );
          return;
        }

        razorpayKeyId = keyId;
        razorpayKeyIdRef.current = keyId;
        order = createdOrder;
        orderRef.current = order;
      }

      if (!razorpayKeyId) {
        setErrorMessage("Razorpay public key is not configured on the server.");
        return;
      }

      const checkoutKey = razorpayKeyId;
      const Razorpay = await loadRazorpayCheckout();

      await new Promise<void>((resolve) => {
        let finished = false;
        let verificationStarted = false;
        let verificationFinished = false;
        let paymentAttemptFailed = false;

        const finish = () => {
          if (finished) return;
          finished = true;
          resolve();
        };

        const finishIfVerificationIdle = () => {
          if (verificationStarted && !verificationFinished) return;
          finish();
        };

        const checkout = new Razorpay({
          key: checkoutKey,
          amount: order.amount,
          currency: order.currency,
          name: "Wallet",
          description: "Add money to wallet",
          order_id: order.id,
          method: checkoutMethodByPaymentMethod[paymentMethod],
          prefill: {
            name: userName,
            email: userEmail,
          },
          theme: {
            color: "#7c3aed",
          },
          modal: {
            confirm_close: true,
            ondismiss: () => {
              if (!paymentAttemptFailed) {
                setMessage((current) =>
                  current ??
                  "Checkout was closed before payment was completed. You can try again with the same order.",
                );
              }

              finishIfVerificationIdle();
            },
          },
          handler: async (response) => {
            verificationStarted = true;
            paymentAttemptFailed = false;
            setIsCheckoutOpen(false);
            setErrorMessage(null);
            setMessage(
              "Payment received. Verifying with the server before crediting your wallet...",
            );

            try {
              await settleVerifiedPayment(
                {
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                },
                order.id,
              );
            } finally {
              verificationFinished = true;
              finish();
            }
          },
        });

        checkout.on("payment.failed", (response) => {
          if (verificationStarted) return;

          paymentAttemptFailed = true;
          setMessage(null);
          setErrorMessage(
            response.error?.description ??
              "The payment attempt failed. You can retry in Checkout.",
          );
        });

        try {
          setIsCheckoutOpen(true);
          checkout.open();
        } catch (error) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Checkout could not be opened. Please try again.",
          );
          finish();
        }
      });
    } catch (error) {
      setMessage(null);
      setErrorMessage(getAddMoneyErrorMessage(error));
    } finally {
      inFlightRef.current = false;
      setIsSubmitting(false);
      setIsCheckoutOpen(false);
    }
  }

  const buttonLabel = pendingVerification
    ? "Check payment status"
    : isSubmitting
      ? isCheckoutOpen
        ? "Complete payment in Checkout..."
        : message?.startsWith("Payment received")
          ? "Verifying payment..."
          : "Opening Checkout..."
      : "Continue to Payment";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add money</CardTitle>
        <CardDescription>
          Pay through Razorpay Checkout. Your wallet is credited only after the
          server verifies the payment.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted/20 p-4 shadow-sm">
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
              disabled={isSubmitting || pendingVerification}
              className="pl-7 tabular-nums"
            />
          </div>
          {showAmountError ? (
            <p className="mt-2 text-xs text-destructive">
              Enter an amount greater than ₹0 with at most two decimal places.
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
                disabled={isSubmitting || pendingVerification}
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

        <fieldset disabled={isSubmitting || pendingVerification}>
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
            The selected method is a preference; you can change it in Checkout.
          </p>
        </fieldset>

        <div>
          <h3 className="text-sm font-medium">Payment summary</h3>
          <dl className="mt-3 divide-y rounded-xl border bg-muted/10 px-4 shadow-sm">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-sm text-muted-foreground">Amount</dt>
              <dd className="text-sm font-medium tabular-nums">
                {formatINR.format(value)}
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
              <dt className="text-sm text-muted-foreground">
                Estimated balance after add
              </dt>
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

        {errorMessage ? (
          <Alert variant="destructive">
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        ) : null}

        <Button
          type="button"
          disabled={!pendingVerification && (!isValid || isSubmitting)}
          onClick={() => void handleContinue()}
          className="w-full sm:w-auto"
        >
          {isSubmitting || pendingVerification ? (
            <>
              <LoaderCircle className="animate-spin" aria-hidden="true" />
              {buttonLabel}
            </>
          ) : (
            <>
              {buttonLabel}
              <ArrowRight aria-hidden="true" />
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
