import { cn } from "cn";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export type WalletActivityType = "credit" | "debit";

export interface WalletActivityItem {
  id: string;
  description: string;
  amount: number;
  type: WalletActivityType;
  date: string;
}

interface WalletActivityProps {
  transactions: WalletActivityItem[];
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

export function WalletActivity({ transactions }: WalletActivityProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Wallet activity</CardTitle>
        <CardDescription>Recent credits and debits from this wallet.</CardDescription>
      </CardHeader>

      <CardContent>
        <ul className="divide-y">
          {transactions.map((transaction) => {
            const Icon =
              transaction.type === "credit" ? ArrowDownLeft : ArrowUpRight;

            return (
              <li
                key={transaction.id}
                className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={cn(
                      "grid size-9 shrink-0 place-items-center rounded-full",
                      transaction.type === "credit"
                        ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {transaction.description}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatDate.format(new Date(transaction.date))}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p
                    className={cn(
                      "font-heading text-sm font-semibold tabular-nums",
                      transaction.type === "credit"
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-foreground",
                    )}
                  >
                    {transaction.type === "credit" ? "+" : "−"}
                    {formatINR.format(transaction.amount)}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {transaction.type === "credit" ? "Credit" : "Debit"}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-5 flex justify-end border-t pt-4">
          <Link
            href="/dashboard/transactions"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            View All
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
