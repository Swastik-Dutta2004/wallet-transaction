"use client";

import { Sidebar } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { PaymentDataState } from "@/components/payments/payment-data-state";
import { RefundForm } from "@/components/refund/refund-form";
import { RefundHistory } from "@/components/refund/refund-history";
import { WalletBalanceCard } from "@/components/wallet/wallet-balance-card";
import { WalletDataState } from "@/components/wallet/wallet-data-state";
import { useAuth } from "@/features/auth/context/auth-context";
import { walletStatusLabel } from "@/features/wallet/api";
import { paiseToRupees } from "@/lib/money";

export default function RefundPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <div className="lg:pl-64">
        <Topbar
          title="Refund"
          userName={user?.name ?? ""}
          userEmail={user?.email ?? ""}
        />

        <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="mb-8">
            <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              Refund
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Request a refund for a successful payment and review processed
              refunds.
            </p>
          </div>

          <WalletDataState>
            {(wallet) => (
              <PaymentDataState userId={user?.id} limit={50}>
                {({ payments, hasMore, fetchNextPage, isFetchingNextPage }) => (
                  <div className="space-y-5">
                    <WalletBalanceCard
                      totalBalance={paiseToRupees(wallet.balance)}
                      availableBalance={paiseToRupees(wallet.availableBalance)}
                      reservedBalance={paiseToRupees(wallet.reservedBalance)}
                      status={walletStatusLabel(wallet.status)}
                    />

                    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                      <RefundForm
                        payments={payments}
                        hasMore={hasMore}
                        onLoadMore={fetchNextPage}
                        isLoadingMore={isFetchingNextPage}
                        availableBalance={paiseToRupees(wallet.availableBalance)}
                        reservedBalance={paiseToRupees(wallet.reservedBalance)}
                      />
                      <RefundHistory payments={payments} hasMore={hasMore} />
                    </div>
                  </div>
                )}
              </PaymentDataState>
            )}
          </WalletDataState>
        </main>
      </div>
    </div>
  );
}
