import { cn } from "cn";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type WithdrawalStatus = "Pending" | "Completed" | "Failed";

interface Withdrawal {
  id: string;
  destination: string;
  amount: number;
  status: WithdrawalStatus;
  date: string;
}

const statusStyles: Record<WithdrawalStatus, string> = {
  Pending: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  Completed: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  Failed: "bg-destructive/10 text-destructive",
};

const withdrawals: Withdrawal[] = [
  {
    id: "WDL-20261127-003",
    destination: "HDFC Bank •••• 4218",
    amount: 12000,
    status: "Completed",
    date: "2026-11-27T10:30:00.000Z",
  },
  {
    id: "WDL-20261126-008",
    destination: "ICICI Bank •••• 8802",
    amount: 5000,
    status: "Pending",
    date: "2026-11-26T16:45:00.000Z",
  },
  {
    id: "WDL-20261124-005",
    destination: "HDFC Bank •••• 4218",
    amount: 8500,
    status: "Failed",
    date: "2026-11-24T12:15:00.000Z",
  },
  {
    id: "WDL-20261121-002",
    destination: "ICICI Bank •••• 8802",
    amount: 3200,
    status: "Completed",
    date: "2026-11-21T09:00:00.000Z",
  },
  {
    id: "WDL-20261118-011",
    destination: "HDFC Bank •••• 4218",
    amount: 15000,
    status: "Completed",
    date: "2026-11-18T18:20:00.000Z",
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

export function WithdrawalHistory() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Withdrawal history</CardTitle>
        <CardDescription>Recent payouts from this wallet.</CardDescription>
      </CardHeader>

      <CardContent>
        <ul className="divide-y">
          {withdrawals.map((withdrawal) => (
            <li key={withdrawal.id} className="py-4 first:pt-0 last:pb-0">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-xs text-muted-foreground">
                    {withdrawal.id}
                  </p>
                  <p className="mt-1 truncate text-sm font-medium">
                    {withdrawal.destination}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {formatDate.format(new Date(withdrawal.date))}
                  </p>
                </div>
                <p className="shrink-0 font-heading text-sm font-semibold tabular-nums">
                  −{formatINR.format(withdrawal.amount)}
                </p>
              </div>

              <div className="mt-2">
                <span
                  className={cn(
                    "inline-flex rounded-full px-2.5 py-1 text-xs font-medium",
                    statusStyles[withdrawal.status],
                  )}
                >
                  {withdrawal.status}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
