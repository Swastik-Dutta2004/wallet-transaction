"use client";

import { AddMoneyForm } from "@/components/add-money/add-money-form";
import { RecentDeposits } from "@/components/add-money/recent-deposits";
import { TransactionDataState } from "@/components/transactions/transaction-data-state";
import { WalletBalanceCard } from "@/components/wallet/wallet-balance-card";
import { WalletDataState } from "@/components/wallet/wallet-data-state";
import { useAuth } from "@/features/auth/context/auth-context";
import { walletStatusLabel } from "@/features/wallet/api";
import { paiseToRupees } from "@/lib/money";

export default function AddMoneyPage() {
  const { user } = useAuth();
  const displayName = user?.name?.trim() || "Wallet user";
  const displayEmail = user?.email || "No email";

  return (
    <>
      <div className="mb-8">
        <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          Add money
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Pay through Razorpay and review recent credits to your wallet.
        </p>
      </div>

      <WalletDataState>
        {(wallet) => {
          const totalBalance = paiseToRupees(wallet.balance);

          return (
            <div className="space-y-5">
              <WalletBalanceCard
                totalBalance={totalBalance}
                availableBalance={paiseToRupees(wallet.availableBalance)}
                reservedBalance={paiseToRupees(wallet.reservedBalance)}
                status={walletStatusLabel(wallet.status)}
              />

              <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                <AddMoneyForm
                  currentBalance={totalBalance}
                  userName={displayName}
                  userEmail={displayEmail}
                />
                <TransactionDataState walletId={wallet.id} limit={100}>
                  {({
                    transactions,
                    hasMore,
                    fetchNextPage,
                    isFetchingNextPage,
                  }) => (
                    <RecentDeposits
                      transactions={transactions}
                      hasMore={hasMore}
                      onLoadMore={fetchNextPage}
                      isFetchingMore={isFetchingNextPage}
                    />
                  )}
                </TransactionDataState>
              </div>
            </div>
          );
        }}
      </WalletDataState>
    </>
  );
}
