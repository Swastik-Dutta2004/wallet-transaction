"use client";

import { AccountOverview } from "@/components/dashboard/account-overview";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { WalletActivity } from "@/components/dashboard/wallet-activity";
import { WalletOverview } from "@/components/dashboard/wallet-overview";
import { TransactionDataState } from "@/components/transactions/transaction-data-state";
import { WalletDataState } from "@/components/wallet/wallet-data-state";
import { useAuth } from "@/features/auth/context/auth-context";
import { walletStatusLabel } from "@/features/wallet/api";
import { paiseToRupees } from "@/lib/money";

function firstName(name?: string) {
  const trimmed = name?.trim();
  if (!trimmed) return "there";
  return trimmed.split(/\s+/)[0] ?? "there";
}

export default function DashboardPage() {
  const { user } = useAuth();
  const displayName = user?.name?.trim() || "Wallet user";
  const displayEmail = user?.email || "No email";
  const greeting = firstName(user?.name);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <div className="lg:pl-64">
        <Topbar title="Dashboard" userName={displayName} userEmail={displayEmail} />

        <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
                Good afternoon, {greeting}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Here is what moved in your wallet today.
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              Balances are loaded from your wallet.
            </p>
          </div>

          <WalletDataState>
            {(wallet) => (
              <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
                <div className="space-y-5">
                  <WalletOverview
                    totalBalance={paiseToRupees(wallet.balance)}
                    availableBalance={paiseToRupees(wallet.availableBalance)}
                    reservedBalance={paiseToRupees(wallet.reservedBalance)}
                  />
                  <TransactionDataState walletId={wallet.id} limit={100}>
                    {(data) => (
                      <>
                        <WalletActivity transactions={data.transactions} />
                        <RecentTransactions
                          transactions={data.transactions.slice(0, 4)}
                        />
                      </>
                    )}
                  </TransactionDataState>
                </div>

                <aside className="space-y-5">
                  <QuickActions />
                  <AccountOverview
                    name={displayName}
                    email={displayEmail}
                    image={user?.image ?? null}
                    status={walletStatusLabel(wallet.status)}
                  />
                </aside>
              </div>
            )}
          </WalletDataState>
        </main>
      </div>
    </div>
  );
}
