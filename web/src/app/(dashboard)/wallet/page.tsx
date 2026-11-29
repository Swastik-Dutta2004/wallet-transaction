import { Sidebar } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { BalanceBreakdown } from "@/components/wallet/balance-breakdown";
import { WalletActivity, type WalletActivityItem } from "@/components/wallet/wallet-activity";
import { WalletActions } from "@/components/wallet/wallet-actions";
import { WalletBalanceCard } from "@/components/wallet/wallet-balance-card";
import { WalletInformation } from "@/components/wallet/wallet-information";

const profile = {
  name: "Aarav Sharma",
  email: "aarav.sharma@example.com",
};

const wallet = {
  id: "WLT-8F42-91C6",
  currency: "INR",
  status: "Active" as const,
  totalBalance: 184250.75,
  availableBalance: 162770.75,
  reservedBalance: 21480,
};

const activity: WalletActivityItem[] = [
  {
    id: "wallet_txn_1",
    description: "Salary credit from Hiring Desk",
    amount: 128000,
    type: "credit",
    date: "2026-11-28T09:30:00.000Z",
  },
  {
    id: "wallet_txn_2",
    description: "Transfer to Meera Iyer",
    amount: 2400,
    type: "debit",
    date: "2026-11-27T18:15:00.000Z",
  },
  {
    id: "wallet_txn_3",
    description: "Razorpay settlement",
    amount: 18750.5,
    type: "credit",
    date: "2026-11-27T14:05:00.000Z",
  },
  {
    id: "wallet_txn_4",
    description: "Electricity bill payment",
    amount: 3120,
    type: "debit",
    date: "2026-11-26T11:45:00.000Z",
  },
];

export default function WalletPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <div className="lg:pl-64">
        <Topbar title="Wallet" userName={profile.name} userEmail={profile.email} />

        <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
                Your wallet
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Manage your balance and recent wallet activity.
              </p>
            </div>
            <p className="text-xs text-muted-foreground">Last synced 4 minutes ago</p>
          </div>

          <div className="space-y-5">
            <WalletBalanceCard
              totalBalance={wallet.totalBalance}
              availableBalance={wallet.availableBalance}
              reservedBalance={wallet.reservedBalance}
              status={wallet.status}
            />

            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
              <div className="space-y-5">
                <BalanceBreakdown
                  availableBalance={wallet.availableBalance}
                  reservedBalance={wallet.reservedBalance}
                />
                <WalletActivity transactions={activity} />
              </div>

              <aside className="space-y-5">
                <WalletActions />
                <WalletInformation
                  walletId={wallet.id}
                  currency={wallet.currency}
                  status={wallet.status}
                />
              </aside>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
