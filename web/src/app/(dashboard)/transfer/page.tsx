"use client";

import { TransferForm } from "@/components/transfer/transfer-form";
import { WalletBalanceCard } from "@/components/wallet/wallet-balance-card";
import { WalletDataState } from "@/components/wallet/wallet-data-state";
import { walletStatusLabel } from "@/features/wallet/api";
import { paiseToRupees } from "@/lib/money";

export default function TransferPage() {
  return (
    <>
      <div className="mb-8">
        <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          Transfer
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Send money to another wallet by confirming the recipient first.
        </p>
      </div>

      <WalletDataState>
        {(wallet) => (
          <div className="space-y-5">
            <WalletBalanceCard
              totalBalance={paiseToRupees(wallet.balance)}
              availableBalance={paiseToRupees(wallet.availableBalance)}
              reservedBalance={paiseToRupees(wallet.reservedBalance)}
              status={walletStatusLabel(wallet.status)}
            />

            <TransferForm
              availableBalance={paiseToRupees(wallet.availableBalance)}
              currency={wallet.currency}
            />
          </div>
        )}
      </WalletDataState>
    </>
  );
}
