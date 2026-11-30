"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import {
  getTransactions,
  toDisplayTransaction,
  type DisplayTransaction,
} from "./api";

export const transactionQueryKeys = {
  all: ["transactions"] as const,
  list: (walletId: string | undefined, limit: number) =>
    [...transactionQueryKeys.all, "list", walletId ?? "", limit] as const,
};

interface UseTransactionsOptions {
  walletId?: string;
  limit?: number;
}

export function useTransactions({ walletId, limit = 50 }: UseTransactionsOptions) {
  const query = useInfiniteQuery({
    queryKey: transactionQueryKeys.list(walletId, limit),
    queryFn: ({ pageParam }) =>
      getTransactions({
        cursor: pageParam as string | undefined,
        limit,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: Boolean(walletId),
  });

  const transactions = useMemo<DisplayTransaction[]>(
    () =>
      (query.data?.pages ?? []).flatMap((page) =>
        page.transactions.map((transaction) =>
          toDisplayTransaction(transaction, walletId ?? ""),
        ),
      ),
    [query.data, walletId],
  );

  return { ...query, transactions };
}
