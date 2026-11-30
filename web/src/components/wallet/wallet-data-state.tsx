"use client";

import { LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { getWalletErrorMessage, type Wallet } from "@/features/wallet/api";
import { useWallet } from "@/features/wallet/use-wallet";

interface WalletDataStateProps {
  children: (wallet: Wallet) => ReactNode;
}

export function WalletDataState({ children }: WalletDataStateProps) {
  const { data, isPending, isError, error, refetch, isFetching } = useWallet();

  if (isPending) {
    return (
      <div className="flex min-h-40 items-center justify-center rounded-3xl border bg-card">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <LoaderCircle className="animate-spin" />
          Loading wallet...
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertDescription className="space-y-3">
          <p>{getWalletErrorMessage(error)}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            disabled={isFetching}
          >
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return <>{children(data.wallet)}</>;
}
