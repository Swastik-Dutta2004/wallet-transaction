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

export function TransactionSummary({ transactions }: TransactionSummaryProps) {
  const stats = [
    {
      label: "Total transactions",
      value: transactions.length,
      tone: "text-foreground",
    },
    {
      label: "Successful",
      value: transactions.filter((item) => item.status === "Success").length,
      tone: "text-emerald-700 dark:text-emerald-400",
    },
    {
      label: "Pending",
      value: transactions.filter((item) => item.status === "Pending").length,
      tone: "text-amber-700 dark:text-amber-400",
    },
    {
      label: "Failed",
      value: transactions.filter((item) => item.status === "Failed").length,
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
        <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className={cn(
                "space-y-1",
                index > 0 && "sm:border-l sm:border-border sm:pl-5",
              )}
            >
              <dt className="text-xs text-muted-foreground">{stat.label}</dt>
              <dd
                className={cn(
                  "font-heading text-2xl font-semibold tabular-nums",
                  stat.tone,
                )}
              >
                {formatCount.format(stat.value)}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
