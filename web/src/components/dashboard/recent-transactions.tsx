import { cn } from "cn";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export type TransactionType = "credit" | "debit";
export type TransactionStatus = "Completed" | "Pending" | "Failed";

export interface RecentTransaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  status: TransactionStatus;
  date: string;
}

interface RecentTransactionsProps {
  transactions: RecentTransaction[];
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

function statusClass(status: TransactionStatus) {
  if (status === "Completed") return "bg-emerald-500/10 text-emerald-700";
  if (status === "Pending") return "bg-amber-500/10 text-amber-700";
  return "bg-destructive/10 text-destructive";
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent transactions</CardTitle>
        <CardDescription>Latest activity across your wallet.</CardDescription>
      </CardHeader>

      <CardContent>
        <ul className="divide-y">
          {transactions.map((transaction) => (
            <li
              key={transaction.id}
              className="grid gap-3 py-4 first:pt-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{transaction.description}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {transaction.type === "credit" ? "Credit" : "Debit"} on{" "}
                  {formatDate.format(new Date(transaction.date))}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <span
                  className={cn(
                    "font-heading text-sm font-semibold tabular-nums",
                    transaction.type === "credit" ? "text-emerald-700" : "text-foreground",
                  )}
                >
                  {transaction.type === "credit" ? "+" : "−"}
                  {formatINR.format(transaction.amount)}
                </span>
                <span
                  className={cn(
                    "rounded-full px-2 py-1 text-xs font-medium",
                    statusClass(transaction.status),
                  )}
                >
                  {transaction.status}
                </span>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex justify-end border-t pt-4">
          <Link href="/dashboard/transactions" className={buttonVariants({ variant: "outline", size: "sm" })}>
            View All
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
