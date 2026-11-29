import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface WalletOverviewProps {
  totalBalance: number;
  availableBalance: number;
  reservedBalance: number;
}

const formatINR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export function WalletOverview({
  totalBalance,
  availableBalance,
  reservedBalance,
}: WalletOverviewProps) {
  return (
    <Card className="relative overflow-hidden">
      <span className="absolute inset-y-0 left-0 w-1 bg-foreground" aria-hidden="true" />

      <CardHeader className="pl-7">
        <CardTitle>Total wallet balance</CardTitle>
        <CardDescription>Across your primary and savings wallets</CardDescription>
      </CardHeader>

      <CardContent className="pl-7">
        <p className="font-heading text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
          {formatINR.format(totalBalance)}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          ₹12,480 cleared into this wallet this month
        </p>

        <div className="mt-6 grid gap-4 border-t pt-5 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">Available balance</p>
            <p className="mt-1 font-heading text-xl font-medium tabular-nums">
              {formatINR.format(availableBalance)}
            </p>
          </div>
          <div className="sm:border-l sm:pl-6">
            <p className="text-sm text-muted-foreground">Reserved balance</p>
            <p className="mt-1 font-heading text-xl font-medium tabular-nums">
              {formatINR.format(reservedBalance)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
