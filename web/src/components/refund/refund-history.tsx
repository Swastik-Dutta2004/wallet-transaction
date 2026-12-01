import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Payment } from "@/components/payments/types";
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

export function RefundHistory({ payments, hasMore }: RefundHistoryProps) {
  const refunds = payments
    .filter((payment) => payment.refund)
    .sort((a, b) => (b.refund?.date ?? "").localeCompare(a.refund?.date ?? ""));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Refund history</CardTitle>
        <CardDescription>Processed refunds from your payment history.</CardDescription>
      </CardHeader>

      <CardContent>
        {refunds.length === 0 ? (
          <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
            No processed refunds in the loaded payments yet.
            {hasMore ? " Load more payments to check older activity." : ""}
          </p>
        ) : (
          <ul className="divide-y">
            {refunds.map((payment) => (
              <li key={payment.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs text-muted-foreground">
                      {payment.refund?.id}
                    </p>
                    <p className="mt-1 truncate text-sm font-medium">
                      {payment.orderId}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatDate.format(new Date(payment.refund?.date ?? payment.createdAt))}
                    </p>
                  </div>
                  <p className="shrink-0 font-heading text-sm font-semibold tabular-nums">
                    {formatINR.format(payment.refund?.amount ?? 0)}
                  </p>
                </div>

                <div className="mt-2">
                  <RefundStatusBadge status="PROCESSED" />
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
