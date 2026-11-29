"use client";

import { cn } from "cn";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { TransactionStatusBadge } from "./transaction-status";
import type { Transaction } from "./types";

interface TransactionDetailsDialogProps {
  transaction: Transaction;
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

export function TransactionDetailsDialog({
  transaction,
  onClose,
}: TransactionDetailsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const TypeIcon =
    transaction.type === "credit" ? ArrowDownLeft : ArrowUpRight;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="transaction-details-title"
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
              id="transaction-details-title"
              className="font-heading text-lg font-semibold"
            >
              Transaction details
            </h2>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              {transaction.id}
            </p>
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>

        <p
          className={cn(
            "mt-6 font-heading text-3xl font-semibold tabular-nums",
            transaction.type === "credit"
              ? "text-emerald-700 dark:text-emerald-400"
              : "text-foreground",
          )}
        >
          {transaction.type === "credit" ? "+" : "−"}
          {formatINR.format(transaction.amount)}
        </p>

        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <TypeIcon className="size-4" aria-hidden="true" />
          {transaction.type === "credit" ? "Credit" : "Debit"} transaction
        </p>

        <dl className="mt-6 divide-y rounded-xl border px-4">
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-sm text-muted-foreground">Transaction ID</dt>
            <dd className="font-mono text-xs font-medium">{transaction.id}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-sm text-muted-foreground">Amount</dt>
            <dd className="text-sm font-medium tabular-nums">
              {formatINR.format(transaction.amount)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-sm text-muted-foreground">Type</dt>
            <dd className="text-sm font-medium">
              {transaction.type === "credit" ? "Credit" : "Debit"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-sm text-muted-foreground">Status</dt>
            <dd>
              <TransactionStatusBadge status={transaction.status} />
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-sm text-muted-foreground">Date</dt>
            <dd className="text-sm font-medium">
              {formatDate.format(new Date(transaction.date))}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-4 py-3">
            <dt className="shrink-0 text-sm text-muted-foreground">Description</dt>
            <dd className="text-right text-sm font-medium">
              {transaction.description}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex justify-end">
          <Button type="button" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </dialog>
  );
}
