import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface WalletInformationProps {
  walletId: string;
  currency: string;
  status: "Active" | "Frozen";
}

const statusStyles: Record<WalletInformationProps["status"], string> = {
  Active: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  Frozen: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
};

export function WalletInformation({
  walletId,
  currency,
  status,
}: WalletInformationProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Wallet information</CardTitle>
        <CardDescription>Details for your primary wallet.</CardDescription>
      </CardHeader>

      <CardContent>
        <dl className="divide-y">
          <div className="flex items-center justify-between gap-4 py-3 first:pt-0">
            <dt className="text-sm text-muted-foreground">Wallet ID</dt>
            <dd className="font-mono text-xs font-medium">{walletId}</dd>
          </div>

          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-sm text-muted-foreground">Currency</dt>
            <dd className="text-sm font-medium">{currency}</dd>
          </div>

          <div className="flex items-center justify-between gap-4 py-3 last:pb-0">
            <dt className="text-sm text-muted-foreground">Status</dt>
            <dd>
              <span
                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[status]}`}
              >
                {status}
              </span>
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
