"use client";

import { LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { getPaymentsErrorMessage } from "@/features/payments/api";
import { usePayments } from "@/features/payments/use-payments";
import type { Payment } from "./types";

export interface PaymentData {
  payments: Payment[];
  hasMore: boolean;
  fetchNextPage: () => Promise<void>;
  isFetchingNextPage: boolean;
}

interface PaymentDataStateProps {
  userId?: string;
  limit?: number;
  children: (data: PaymentData) => ReactNode;
}

export function PaymentDataState({
  userId,
  limit = 50,
  children,
}: PaymentDataStateProps) {
  const query = usePayments({ userId, limit });

  if (query.isPending) {
    return (
      <div className="flex min-h-40 items-center justify-center rounded-3xl border bg-card">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <LoaderCircle className="animate-spin" />
          Loading payments...
        </div>
      </div>
    );
  }

  if (query.isError && !query.data) {
    return (
      <Alert variant="destructive">
        <AlertDescription className="space-y-3">
          <p>{getPaymentsErrorMessage(query.error)}</p>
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
      {query.isError && query.data ? (
        <Alert variant="destructive">
          <AlertDescription className="space-y-3">
            <p>{getPaymentsErrorMessage(query.error)}</p>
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
      ) : null}

      {children({
        payments: query.payments,
        hasMore: Boolean(query.hasNextPage),
        fetchNextPage: () =>
          query
            .fetchNextPage({ cancelRefetch: false })
            .then(() => undefined),
        isFetchingNextPage: query.isFetchingNextPage,
      })}
    </>
  );
}
