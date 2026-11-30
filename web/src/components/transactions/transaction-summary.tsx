import { cn } from "cn";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Transaction } from "./types";

interface TransactionSummaryProps {
  transactions: Transaction[];
}

const formatCount = new Intl.NumberFormat("en-IN");
const formatINR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export function TransactionSummary({ transactions }: TransactionSummaryProps) {
  const totalCredits = transactions
    .filter((item) => item.type === "credit")
    .reduce((total, item) => total + item.amount, 0);
  const totalDebits = transactions
    .filter((item) => item.type === "debit")
    .reduce((total, item) => total + item.amount, 0);

  const stats = [
    {
      label: "Total transactions",
      value: formatCount.format(transactions.length),
      tone: "text-foreground",
    },
    {
      label: "Total credits",
      value: formatINR.format(totalCredits),
      tone: "text-emerald-700 dark:text-emerald-400",
    },
    {
      label: "Total debits",
      value: formatINR.format(totalDebits),
      tone: "text-foreground",
    },
    {
      label: "Successful",
      value: formatCount.format(
        transactions.filter((item) => item.status === "Success").length,
      ),
      tone: "text-emerald-700 dark:text-emerald-400",
    },
    {
      label: "Pending",
      value: formatCount.format(
        transactions.filter((item) => item.status === "Pending").length,
      ),
      tone: "text-amber-700 dark:text-amber-400",
    },
    {
      label: "Failed",
      value: formatCount.format(
        transactions.filter((item) => item.status === "Failed").length,
      ),
      tone: "text-destructive",
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Transaction summary</CardTitle>
        <CardDescription>Overview of your wallet activity.</CardDescription>
      </CardHeader>

      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {stats.map((stat) => (
            <div key={stat.label} className="space-y-1 rounded-xl border bg-muted/20 p-3 shadow-sm">
              <dt className="text-xs text-muted-foreground">{stat.label}</dt>
              <dd
                className={cn(
                  "font-heading text-xl font-semibold tabular-nums",
                  stat.tone,
                )}
              >
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
