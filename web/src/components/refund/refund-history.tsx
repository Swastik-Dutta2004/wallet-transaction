"use client";

import { useQueryClient } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";
import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Payment, PaymentRefund } from "@/components/payments/types";
import { paymentQueryKeys } from "@/features/payments/use-payments";
import {
  getRefundErrorMessage,
  reconcileRefund,
} from "@/features/refunds/api";
import { RefundStatusBadge } from "./refund-status-badge";

interface RefundHistoryProps {
  payments: Payment[];
  hasMore: boolean;
}

const formatINR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const formatDate = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

function refundsForPayment(payment: Payment): PaymentRefund[] {
  if (payment.refunds.length > 0) {
    return payment.refunds;
  }

  return payment.refund ? [payment.refund] : [];
}

export function RefundHistory({ payments, hasMore }: RefundHistoryProps) {
  const queryClient = useQueryClient();
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refunds = payments
    .flatMap((payment) =>
      refundsForPayment(payment).map((refund) => ({ payment, refund })),
    )
    .sort(
      (a, b) =>
        new Date(b.refund.date).getTime() - new Date(a.refund.date).getTime(),
    );
  const pendingCount = refunds.filter(
    ({ refund }) => refund.status === "PENDING" || refund.status === "CREATED",
  ).length;

  async function checkRefund(refundId: string) {
    if (checkingId) return;

    setCheckingId(refundId);
    setError(null);

    try {
      await reconcileRefund(refundId);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: paymentQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: ["wallet"] }),
        queryClient.invalidateQueries({ queryKey: ["transactions"] }),
      ]);
    } catch (checkError) {
      setError(
        getRefundErrorMessage(
          checkError,
          "Could not check the refund status. Please try again.",
        ),
      );
    } finally {
      setCheckingId(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Refund history</CardTitle>
        <CardDescription>
          Pending and completed refunds from your loaded payments
          {pendingCount > 0 ? ` · ${pendingCount} awaiting confirmation` : ""}.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {error ? (
          <p role="alert" className="mb-3 text-sm text-destructive">
            {error}
          </p>
        ) : null}

        {refunds.length === 0 ? (
          <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
            No refunds in the loaded payments yet.
            {hasMore ? " Load more payments to check older activity." : ""}
          </p>
        ) : (
          <ul className="divide-y">
            {refunds.map(({ payment, refund }) => {
              const unsettled =
                refund.status === "PENDING" || refund.status === "CREATED";

              return (
                <li key={refund.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs text-muted-foreground">
                        {refund.razorpayRefundId ?? refund.id}
                      </p>
                      <p className="mt-1 truncate text-sm font-medium">
                        {payment.orderId}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {formatDate.format(new Date(refund.date))}
                      </p>
                    </div>
                    <p className="shrink-0 font-heading text-sm font-semibold tabular-nums">
                      {formatINR.format(refund.amount)}
                    </p>
                  </div>

                  {refund.reason ? (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {refund.reason}
                    </p>
                  ) : null}

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <RefundStatusBadge status={refund.status} />
                    {unsettled ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void checkRefund(refund.id)}
                        disabled={checkingId !== null}
                      >
                        {checkingId === refund.id ? (
                          <LoaderCircle
                            className="animate-spin"
                            aria-hidden="true"
                          />
                        ) : null}
                        Check status
                      </Button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
