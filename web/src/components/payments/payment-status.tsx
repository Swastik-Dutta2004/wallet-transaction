import { cn } from "cn";
import type { PaymentStatus } from "./types";

interface PaymentStatusBadgeProps {
  status: PaymentStatus;
}

const statusStyles: Record<PaymentStatus, string> = {
  Success: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  Pending: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  Failed: "bg-destructive/10 text-destructive",
  Refunded: "bg-sky-500/10 text-sky-700 dark:text-sky-400",
};

const statusDots: Record<PaymentStatus, string> = {
  Success: "bg-emerald-600 dark:bg-emerald-400",
  Pending: "bg-amber-600 dark:bg-amber-400",
  Failed: "bg-destructive",
  Refunded: "bg-sky-600 dark:bg-sky-400",
};

export function PaymentStatusBadge({ status }: PaymentStatusBadgeProps) {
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
