import { cn } from "cn";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Payment } from "./types";

interface PaymentSummaryProps {
  payments: Payment[];
}

const formatCount = new Intl.NumberFormat("en-IN");

export function PaymentSummary({ payments }: PaymentSummaryProps) {
  const stats = [
    {
      label: "Loaded payments",
      value: payments.length,
      tone: "text-foreground",
    },
    {
      label: "Successful payments",
      value: payments.filter((item) => item.status === "Success").length,
      tone: "text-emerald-700 dark:text-emerald-400",
    },
    {
      label: "Pending payments",
      value: payments.filter((item) => item.status === "Pending").length,
      tone: "text-amber-700 dark:text-amber-400",
    },
    {
      label: "Failed payments",
      value: payments.filter((item) => item.status === "Failed").length,
      tone: "text-destructive",
    },
    {
      label: "Fully refunded",
      value: payments.filter((item) => item.status === "Refunded").length,
      tone: "text-sky-700 dark:text-sky-400",
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment summary</CardTitle>
        <CardDescription>
          Overview of payments loaded from the server.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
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
