"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/features/auth/context/auth-context";
import { getWallet } from "./api";

export const walletQueryKeys = {
  all: ["wallet"] as const,
  details: (userId: string | null) =>
    [...walletQueryKeys.all, "get-wallet", userId] as const,
};

export function useWallet() {
  const { user } = useAuth();

  return useQuery({
    queryKey: walletQueryKeys.details(user?.id ?? null),
    queryFn: getWallet,
    enabled: Boolean(user),
  });
}
