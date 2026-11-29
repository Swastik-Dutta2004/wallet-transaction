import { cn } from "cn";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface BalanceBreakdownProps {
  availableBalance: number;
  reservedBalance: number;
}

const formatINR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

function share(value: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((value / total) * 100);
}

export function BalanceBreakdown({
  availableBalance,
  reservedBalance,
}: BalanceBreakdownProps) {
  const total = availableBalance + reservedBalance;
  const availablePercent = share(availableBalance, total);
  const reservedPercent = total > 0 ? 100 - availablePercent : 0;

  const segments = [
    {
      label: "Available",
      amount: availableBalance,
      percent: availablePercent,
      color: "bg-chart-3",
    },
    {
      label: "Reserved",
      amount: reservedBalance,
      percent: reservedPercent,
      color: "bg-chart-1",
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Balance breakdown</CardTitle>
        <CardDescription>How your wallet balance is allocated.</CardDescription>
      </CardHeader>

      <CardContent>
        <div
          role="img"
          aria-label={`${availablePercent}% available and ${reservedPercent}% reserved`}
          className="flex h-3 w-full overflow-hidden rounded-full bg-muted"
        >
          {segments.map((segment) => (
            <div
              key={segment.label}
              className={cn("h-full", segment.color)}
              style={{ width: `${segment.percent}%` }}
              aria-hidden="true"
            />
          ))}
        </div>

        <div className="mt-6 space-y-5">
          {segments.map((segment) => (
            <div key={segment.label}>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span
                    className={cn("size-2 rounded-full", segment.color)}
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium">{segment.label}</span>
                </div>
                <span className="text-sm font-medium tabular-nums">
                  {formatINR.format(segment.amount)}
                </span>
              </div>

              <div
                role="progressbar"
                aria-label={`${segment.label} balance`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={segment.percent}
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
              >
                <div
                  className={cn("h-full rounded-full", segment.color)}
                  style={{ width: `${segment.percent}%` }}
                />
              </div>

              <p className="mt-1 text-xs text-muted-foreground">
                {segment.percent}% of wallet balance
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
