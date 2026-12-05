"use client";

import { Sidebar } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { BalanceBreakdown } from "@/components/wallet/balance-breakdown";
import { TransactionDataState } from "@/components/transactions/transaction-data-state";
import { WalletActivity } from "@/components/wallet/wallet-activity";
import { WalletActions } from "@/components/wallet/wallet-actions";
import { WalletBalanceCard } from "@/components/wallet/wallet-balance-card";
import { WalletDataState } from "@/components/wallet/wallet-data-state";
import { WalletInformation } from "@/components/wallet/wallet-information";
import { useAuth } from "@/features/auth/context/auth-context";
import { walletStatusLabel } from "@/features/wallet/api";
import { paiseToRupees } from "@/lib/money";

export default function WalletPage() {
  const { user } = useAuth();
  const displayName = user?.name?.trim() || "Wallet user";
  const displayEmail = user?.email || "No email";

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <div className="lg:pl-64">
        <Topbar title="Wallet" userName={displayName} userEmail={displayEmail} />

        <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
                Your wallet
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Manage your balance and recent wallet activity.
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              Balances are loaded from your wallet.
            </p>
          </div>

          <WalletDataState>
            {(wallet) => {
              const availableBalance = paiseToRupees(wallet.availableBalance);
              const reservedBalance = paiseToRupees(wallet.reservedBalance);
              const status = walletStatusLabel(wallet.status);

              return (
                <div className="space-y-5">
                  <WalletBalanceCard
                    totalBalance={paiseToRupees(wallet.balance)}
                    availableBalance={availableBalance}
                    reservedBalance={reservedBalance}
                    status={status}
                  />

                  <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
                    <div className="space-y-5">
                      <BalanceBreakdown
                        availableBalance={availableBalance}
                        reservedBalance={reservedBalance}
                      />
                      <TransactionDataState walletId={wallet.id} limit={50}>
                        {(data) => (
                          <WalletActivity
                            transactions={data.transactions.slice(0, 4)}
                          />
                        )}
                      </TransactionDataState>
                    </div>

                    <aside className="space-y-5">
                      <WalletActions />
                      <WalletInformation
                        walletId={wallet.id}
                        currency={wallet.currency}
                        status={status}
                      />
                    </aside>
                  </div>
                </div>
              );
            }}
          </WalletDataState>
        </main>
      </div>
    </div>
  );
}
