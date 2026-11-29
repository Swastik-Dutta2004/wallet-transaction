"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { PaymentStatusBadge } from "./payment-status";
import type { Payment } from "./types";

interface PaymentDetailsDialogProps {
  payment: Payment;
  onClose: () => void;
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
  hour: "2-digit",
  minute: "2-digit",
});

export function PaymentDetailsDialog({
  payment,
  onClose,
}: PaymentDetailsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="payment-details-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border bg-popover p-0 text-popover-foreground shadow-xl ring-1 ring-foreground/10 backdrop:bg-foreground/30"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="payment-details-title"
              className="font-heading text-lg font-semibold"
            >
              Payment details
            </h2>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              {payment.orderId}
            </p>
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>

        <p className="mt-6 font-heading text-3xl font-semibold tabular-nums">
          {formatINR.format(payment.amount)}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {payment.description}
        </p>

        <dl className="mt-6 divide-y rounded-xl border px-4">
          <div className="flex items-start justify-between gap-4 py-3">
            <dt className="shrink-0 text-sm text-muted-foreground">Order ID</dt>
            <dd className="break-all rounded-md bg-muted px-2 py-1 text-right font-mono text-xs font-medium">
              {payment.orderId}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-4 py-3">
            <dt className="shrink-0 text-sm text-muted-foreground">Payment ID</dt>
            <dd className="break-all text-right font-mono text-xs font-medium">
              {payment.paymentId ?? "Not available"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-sm text-muted-foreground">Amount</dt>
            <dd className="text-sm font-medium tabular-nums">
              {formatINR.format(payment.amount)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-sm text-muted-foreground">Status</dt>
            <dd>
              <PaymentStatusBadge status={payment.status} />
            </dd>
          </div>
          <div className="flex items-start justify-between gap-4 py-3">
            <dt className="shrink-0 text-sm text-muted-foreground">Method</dt>
            <dd className="text-right text-sm font-medium">{payment.method}</dd>
          </div>
          <div className="flex items-start justify-between gap-4 py-3">
            <dt className="shrink-0 text-sm text-muted-foreground">Created</dt>
            <dd className="text-right text-sm font-medium">
              {formatDate.format(new Date(payment.createdAt))}
            </dd>
          </div>
        </dl>

        {payment.refund ? (
          <section className="mt-5 rounded-xl border border-sky-500/20 bg-sky-500/5 p-4">
            <h3 className="text-sm font-semibold text-sky-700 dark:text-sky-400">
              Refund information
            </h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex items-start justify-between gap-4">
                <dt className="text-muted-foreground">Refund ID</dt>
                <dd className="break-all text-right font-mono text-xs font-medium">
                  {payment.refund.id}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Refunded amount</dt>
                <dd className="font-medium tabular-nums">
                  {formatINR.format(payment.refund.amount)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Refunded on</dt>
                <dd className="font-medium">
                  {formatDate.format(new Date(payment.refund.date))}
                </dd>
              </div>
              {payment.refund.reason ? (
                <div className="flex items-start justify-between gap-4">
                  <dt className="shrink-0 text-muted-foreground">Reason</dt>
                  <dd className="text-right font-medium">
                    {payment.refund.reason}
                  </dd>
                </div>
              ) : null}
            </dl>
          </section>
        ) : null}

        <p className="mt-4 text-xs text-muted-foreground">
          Payment methods are illustrative preview data. No Razorpay Checkout
          or refund was used.
        </p>

        <div className="mt-6 flex justify-end">
          <Button type="button" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </dialog>
  );
}
