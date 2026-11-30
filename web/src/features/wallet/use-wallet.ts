"use client";

import { useQuery } from "@tanstack/react-query";
import { getWallet } from "./api";

export const walletQueryKeys = {
  all: ["wallet"] as const,
  details: () => [...walletQueryKeys.all, "get-wallet"] as const,
};

export function useWallet() {
  return useQuery({
    queryKey: walletQueryKeys.details(),
    queryFn: getWallet,
  });
}
