import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TransactionStatusBadge } from "@/components/transactions/transaction-status";
import type { TransactionStatus } from "@/components/transactions/types";

interface Deposit {
  id: string;
  description: string;
  amount: number;
  status: TransactionStatus;
  date: string;
}

const deposits: Deposit[] = [
  {
    id: "DEP-20261128-004",
    description: "UPI credit from Hiring Desk",
    amount: 128000,
    status: "Success",
    date: "2026-11-28T09:30:00.000Z",
  },
  {
    id: "DEP-20261127-011",
    description: "Bank transfer from Rohan Mehta",
    amount: 5600,
    status: "Success",
    date: "2026-11-27T15:50:00.000Z",
  },
  {
    id: "DEP-20261126-006",
    description: "Razorpay settlement",
    amount: 18750.5,
    status: "Pending",
    date: "2026-11-26T14:05:00.000Z",
  },
  {
    id: "DEP-20261124-002",
    description: "Refund from merchant",
    amount: 4450,
    status: "Success",
    date: "2026-11-24T16:20:00.000Z",
  },
  {
    id: "DEP-20261122-009",
    description: "Wallet top-up from bank",
    amount: 15000,
    status: "Failed",
    date: "2026-11-22T19:05:00.000Z",
  },
];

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

export function RecentDeposits() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent deposits</CardTitle>
        <CardDescription>Latest credits into this wallet.</CardDescription>
      </CardHeader>

      <CardContent>
        <ul className="divide-y">
          {deposits.map((deposit) => (
            <li key={deposit.id} className="py-4 first:pt-0 last:pb-0">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-xs text-muted-foreground">
                    {deposit.id}
                  </p>
                  <p className="mt-1 truncate text-sm font-medium">
                    {deposit.description}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {formatDate.format(new Date(deposit.date))}
                  </p>
                </div>
                <p className="shrink-0 font-heading text-sm font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                  +{formatINR.format(deposit.amount)}
                </p>
              </div>

              <div className="mt-2">
                <TransactionStatusBadge status={deposit.status} />
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
