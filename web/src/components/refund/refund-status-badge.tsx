import { cn } from "cn";
import {
  refundStatusLabel,
  type RefundStatus,
} from "@/features/refunds/api";

const statusStyles: Record<RefundStatus, string> = {
  CREATED: "bg-slate-500/10 text-slate-700 dark:text-slate-300",
  PENDING: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  PROCESSED: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  FAILED: "bg-destructive/10 text-destructive",
};

interface RefundStatusBadgeProps {
  status: RefundStatus;
}

export function RefundStatusBadge({ status }: RefundStatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-medium",
        statusStyles[status],
      )}
    >
      {refundStatusLabel(status)}
    </span>
  );
}
