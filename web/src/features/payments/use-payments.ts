"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getPaymentHistory } from "./api";

export const paymentQueryKeys = {
  all: ["payments"] as const,
  list: (userId: string | undefined, limit: number) =>
    [...paymentQueryKeys.all, "list", userId ?? "", limit] as const,
};

interface UsePaymentsOptions {
  userId?: string;
  limit?: number;
}

export function usePayments({ userId, limit = 50 }: UsePaymentsOptions) {
  const query = useInfiniteQuery({
    queryKey: paymentQueryKeys.list(userId, limit),
    queryFn: ({ pageParam }) =>
      getPaymentHistory({
        cursor: pageParam as string | undefined,
        limit,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: Boolean(userId),
  });

  const payments = useMemo(
    () => (query.data?.pages ?? []).flatMap((page) => page.payments),
    [query.data],
  );

  return { ...query, payments };
}
