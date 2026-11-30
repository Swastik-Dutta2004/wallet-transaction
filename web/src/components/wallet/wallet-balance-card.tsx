import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface WalletBalanceCardProps {
  totalBalance: number;
  availableBalance: number;
  reservedBalance: number;
  status: "Active" | "Frozen";
}

const formatINR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export function WalletBalanceCard({
  totalBalance,
  availableBalance,
  reservedBalance,
  status,
}: WalletBalanceCardProps) {
  return (
    <Card className="relative overflow-hidden rounded-3xl bg-primary text-primary-foreground shadow-xl ring-1 ring-primary-foreground/10">
      <div
        className="pointer-events-none absolute -right-24 -top-28 size-72 rounded-full bg-emerald-300/10 blur-3xl"
        aria-hidden="true"
      />

      <CardHeader className="relative gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle className="text-sm font-normal text-primary-foreground/70">
            Total balance
          </CardTitle>
          <CardDescription className="mt-1 text-primary-foreground/60">
            Primary wallet in INR
          </CardDescription>
        </div>

        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-primary-foreground/10 px-3 py-1 text-xs font-medium ring-1 ring-inset ring-primary-foreground/10">
          <span
            className={`size-1.5 rounded-full ${
              status === "Active" ? "bg-emerald-300" : "bg-amber-300"
            }`}
            aria-hidden="true"
          />
          {status} wallet
        </span>
      </CardHeader>

      <CardContent className="relative pt-0">
        <p className="font-heading text-5xl font-semibold tracking-tight tabular-nums sm:text-6xl lg:text-7xl">
          {formatINR.format(totalBalance)}
        </p>
        <p className="mt-3 text-sm text-primary-foreground/60">
          Updated 4 minutes ago
        </p>

        <div className="mt-10 grid gap-6 border-t border-primary-foreground/15 pt-6 sm:grid-cols-2">
          <div>
            <p className="text-sm text-primary-foreground/65">Available balance</p>
            <p className="mt-1 font-heading text-2xl font-medium tracking-tight tabular-nums sm:text-3xl">
              {formatINR.format(availableBalance)}
            </p>
          </div>

          <div className="sm:border-l sm:border-primary-foreground/15 sm:pl-6">
            <p className="text-sm text-primary-foreground/65">Reserved balance</p>
            <p className="mt-1 font-heading text-2xl font-medium tracking-tight tabular-nums sm:text-3xl">
              {formatINR.format(reservedBalance)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
