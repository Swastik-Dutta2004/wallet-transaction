"use client";

import { LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  getTransactionsErrorMessage,
  type DisplayTransaction,
} from "@/features/transactions/api";
import { useTransactions } from "@/features/transactions/use-transactions";

export interface TransactionData {
  transactions: DisplayTransaction[];
  hasMore: boolean;
  fetchNextPage: () => Promise<void>;
  isFetchingNextPage: boolean;
}

interface TransactionDataStateProps {
  walletId: string;
  limit?: number;
  children: (data: TransactionData) => ReactNode;
}

export function TransactionDataState({
  walletId,
  limit = 50,
  children,
}: TransactionDataStateProps) {
  const query = useTransactions({ walletId, limit });

  if (query.isPending) {
    return (
      <div className="flex min-h-40 items-center justify-center rounded-3xl border bg-card">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <LoaderCircle className="animate-spin" />
          Loading transactions...
        </div>
      </div>
    );
  }

  if (query.isError && !query.data) {
    return (
      <Alert variant="destructive">
        <AlertDescription className="space-y-3">
          <p>{getTransactionsErrorMessage(query.error)}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void query.refetch()}
            disabled={query.isFetching}
          >
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <>
      {children({
        transactions: query.transactions,
        hasMore: Boolean(query.hasNextPage),
        fetchNextPage: () =>
          query
            .fetchNextPage({ cancelRefetch: false, throwOnError: true })
            .then(() => undefined),
        isFetchingNextPage: query.isFetchingNextPage,
      })}
    </>
  );
}
