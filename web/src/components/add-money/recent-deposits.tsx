import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TransactionStatusBadge } from "@/components/transactions/transaction-status";
import type { DisplayTransaction } from "@/features/transactions/api";

interface RecentDepositsProps {
  transactions: DisplayTransaction[];
  hasMore?: boolean;
  onLoadMore?: () => Promise<void>;
  isFetchingMore?: boolean;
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

export function RecentDeposits({
  transactions,
  hasMore = false,
  onLoadMore,
  isFetchingMore = false,
}: RecentDepositsProps) {
  const deposits = transactions
    .filter((transaction) => transaction.type === "credit")
    .slice(0, 5);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent credits</CardTitle>
        <CardDescription>
          Newest credits recorded for this wallet, including transfers and refunds.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {deposits.length === 0 ? (
          <p className="py-6 text-sm text-muted-foreground">
            No credits have been recorded for this wallet yet.
          </p>
        ) : (
          <ul className="divide-y">
            {deposits.map((deposit) => (
              <li key={deposit.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-muted-foreground">
                      {deposit.id}
                    </p>
                    <p className="mt-1 truncate text-sm font-medium">
                      {deposit.description}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatDate.format(new Date(deposit.date))}
                    </p>
                  </div>
                  <p className="shrink-0 font-heading text-sm font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                    +{formatINR.format(deposit.amount)}
                  </p>
                </div>

                <div className="mt-2">
                  <TransactionStatusBadge status={deposit.status} />
                </div>
              </li>
            ))}
          </ul>
        )}

        {hasMore && deposits.length < 5 && onLoadMore ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void onLoadMore()}
            disabled={isFetchingMore}
          >
            {isFetchingMore ? "Loading more..." : "Load more credits"}
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}
