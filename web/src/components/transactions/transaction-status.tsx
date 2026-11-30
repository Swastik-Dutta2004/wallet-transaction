import { cn } from "cn";
import type { TransactionStatus } from "./types";

interface TransactionStatusBadgeProps {
  status: TransactionStatus;
}

const statusStyles: Record<TransactionStatus, string> = {
  Success: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  Pending: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  Failed: "bg-destructive/10 text-destructive",
};

const statusDots: Record<TransactionStatus, string> = {
  Success: "bg-emerald-600 dark:bg-emerald-400",
  Pending: "bg-amber-600 dark:bg-amber-400",
  Failed: "bg-destructive",
};

export function TransactionStatusBadge({ status }: TransactionStatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium whitespace-nowrap ring-1 ring-inset ring-foreground/5",
        statusStyles[status],
      )}
    >
      <span className={cn("size-1.5 rounded-full", statusDots[status])} aria-hidden="true" />
      {status}
    </span>
  );
}
