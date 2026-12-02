import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RefundStatusBadge } from "@/components/refund/refund-status-badge";
import { PaymentStatusBadge } from "./payment-status";
import type { Payment } from "./types";

interface PaymentTableProps {
  payments: Payment[];
  onViewDetails: (payment: Payment) => void;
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

function OrderId({ orderId }: { orderId: string }) {
  return (
    <span className="inline-flex rounded-md bg-muted px-2 py-1 font-mono text-xs font-medium">
      {orderId}
    </span>
  );
}

function latestRefund(payment: Payment) {
  return payment.refunds[0] ?? payment.refund;
}

export function PaymentTable({ payments, onViewDetails }: PaymentTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Payments</CardTitle>
        <CardDescription>All payments in the selected view.</CardDescription>
      </CardHeader>

      <CardContent>
        {payments.length === 0 ? (
          <div className="rounded-lg border border-dashed py-12 text-center">
            <p className="text-sm font-medium">No payments found</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different search or clear the filters.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto rounded-xl border md:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/45 text-left text-xs text-muted-foreground">
                    <th scope="col" className="pb-3 font-medium">
                      Description
                    </th>
                    <th scope="col" className="pb-3 font-medium">
                      Razorpay order ID
                    </th>
                    <th scope="col" className="pb-3 font-medium">
                      Payment ID
                    </th>
                    <th scope="col" className="pb-3 text-right font-medium">
                      Amount
                    </th>
                    <th scope="col" className="pb-3 font-medium">
                      Method
                    </th>
                    <th scope="col" className="pb-3 font-medium">
                      Status
                    </th>
                    <th scope="col" className="pb-3 font-medium">
                      Refund
                    </th>
                    <th scope="col" className="pb-3 font-medium">
                      Created
                    </th>
                    <th scope="col" className="pb-3 text-right font-medium">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y [&>tr]:transition-colors [&>tr:hover]:bg-muted/30">
                  {payments.map((payment) => (
                    <tr key={payment.id} className="align-middle">
                      <td className="py-4 font-medium">{payment.description}</td>
                      <td className="py-4">
                        <OrderId orderId={payment.orderId} />
                      </td>
                      <td className="py-4 font-mono text-xs text-muted-foreground">
                        {payment.paymentId ?? "—"}
                      </td>
                      <td className="py-4 text-right font-heading font-semibold tabular-nums">
                        {formatINR.format(payment.amount)}
                      </td>
                      <td className="py-4 text-muted-foreground">
                        {payment.method ?? "Not recorded"}
                      </td>
                      <td className="py-4">
                        <PaymentStatusBadge status={payment.status} />
                      </td>
                      <td className="py-4">
                        {latestRefund(payment) ? (
                          <RefundStatusBadge
                            status={latestRefund(payment)!.status}
                          />
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="py-4 text-muted-foreground">
                        {formatDate.format(new Date(payment.createdAt))}
                      </td>
                      <td className="py-4 text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => onViewDetails(payment)}
                        >
                          View Details
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y rounded-xl border px-4 py-1 md:hidden">
              {payments.map((payment) => (
                <div key={payment.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{payment.description}</p>
                      <div className="mt-2">
                        <OrderId orderId={payment.orderId} />
                      </div>
                    </div>
                    <p className="shrink-0 font-heading text-sm font-semibold tabular-nums">
                      {formatINR.format(payment.amount)}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <PaymentStatusBadge status={payment.status} />
                    {latestRefund(payment) ? (
                      <RefundStatusBadge
                        status={latestRefund(payment)!.status}
                      />
                    ) : null}
                    <span className="text-xs text-muted-foreground">
                      {payment.method ?? "Not recorded"}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate.format(new Date(payment.createdAt))}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="ml-auto"
                      onClick={() => onViewDetails(payment)}
                    >
                      View Details
                    </Button>
                  </div>

                  {payment.paymentId ? (
                    <p className="mt-2 truncate font-mono text-xs text-muted-foreground">
                      {payment.paymentId}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
