import { AccountOverview } from "@/components/dashboard/account-overview";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { RecentTransactions, type RecentTransaction } from "@/components/dashboard/recent-transactions";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { WalletActivity } from "@/components/dashboard/wallet-activity";
import { WalletOverview } from "@/components/dashboard/wallet-overview";

const profile = {
  name: "Aarav Sharma",
  email: "aarav.sharma@example.com",
  status: "Active" as const,
};

const balances = {
  totalBalance: 184250.75,
  availableBalance: 162770.75,
  reservedBalance: 21480,
};

const transactions: RecentTransaction[] = [
  {
    id: "txn_1",
    description: "Salary credit from Hiring Desk",
    amount: 128000,
    type: "credit",
    status: "Completed",
    date: "2026-11-28T09:30:00.000Z",
  },
  {
    id: "txn_2",
    description: "Transfer to Meera Iyer",
    amount: 2400,
    type: "debit",
    status: "Completed",
    date: "2026-11-27T18:15:00.000Z",
  },
  {
    id: "txn_3",
    description: "Razorpay settlement",
    amount: 18750.5,
    type: "credit",
    status: "Pending",
    date: "2026-11-27T14:05:00.000Z",
  },
  {
    id: "txn_4",
    description: "Electricity bill payment",
    amount: 3120,
    type: "debit",
    status: "Failed",
    date: "2026-11-26T11:45:00.000Z",
  },
];

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <div className="lg:pl-64">
        <Topbar title="Dashboard" userName={profile.name} userEmail={profile.email} />

        <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
                Good afternoon, Aarav
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Here is what moved in your wallet today.
              </p>
            </div>
            <p className="text-xs text-muted-foreground">Last synced 4 minutes ago</p>
          </div>

          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
            <div className="space-y-5">
              <WalletOverview {...balances} />
              <WalletActivity />
              <RecentTransactions transactions={transactions} />
            </div>

            <aside className="space-y-5">
              <QuickActions />
              <AccountOverview name={profile.name} email={profile.email} status={profile.status} />
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}
