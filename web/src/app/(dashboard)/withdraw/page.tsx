"use client";

import { Sidebar } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { WalletBalanceCard } from "@/components/wallet/wallet-balance-card";
import { WalletDataState } from "@/components/wallet/wallet-data-state";
import { walletStatusLabel } from "@/features/wallet/api";
import { paiseToRupees } from "@/lib/money";
import { WithdrawForm } from "@/components/withdraw/withdraw-form";
import { WithdrawalHistory } from "@/components/withdraw/withdrawal-history";

const profile = {
  name: "Aarav Sharma",
  email: "aarav.sharma@example.com",
};

export default function WithdrawPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <div className="lg:pl-64">
        <Topbar
          title="Withdraw"
          userName={profile.name}
          userEmail={profile.email}
        />

        <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="mb-8">
            <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              Withdraw
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Preview a payout to a saved account and review past withdrawals.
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

                <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                  <WithdrawForm
                    availableBalance={paiseToRupees(wallet.availableBalance)}
                    reservedBalance={paiseToRupees(wallet.reservedBalance)}
                  />
                  <WithdrawalHistory />
                </div>
              </div>
            )}
          </WalletDataState>
        </main>
      </div>
    </div>
  );
}
