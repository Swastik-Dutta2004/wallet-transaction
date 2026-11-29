"use client";

import { useMemo, useState } from "react";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import {
  TransactionFilters,
  type DateRangeFilter,
  type SortOption,
  type TransactionFilter,
} from "@/components/transactions/transaction-filters";
import { TransactionDetailsDialog } from "@/components/transactions/transaction-details-dialog";
import { TransactionPagination } from "@/components/transactions/transaction-pagination";
import { TransactionSummary } from "@/components/transactions/transaction-summary";
import { TransactionTable } from "@/components/transactions/transaction-table";
import type { Transaction } from "@/components/transactions/types";

const profile = {
  name: "Aarav Sharma",
  email: "aarav.sharma@example.com",
};

const transactions: Transaction[] = [
  {
    id: "TXN-20261128-001",
    description: "Salary credit from Hiring Desk",
    type: "credit",
    amount: 128000,
    status: "Success",
    date: "2026-11-28T09:30:00.000Z",
  },
  {
    id: "TXN-20261127-014",
    description: "Transfer to Meera Iyer",
    type: "debit",
    amount: 2400,
    status: "Success",
    date: "2026-11-27T18:15:00.000Z",
  },
  {
    id: "TXN-20261127-009",
    description: "Razorpay settlement",
    type: "credit",
    amount: 18750.5,
    status: "Success",
    date: "2026-11-27T14:05:00.000Z",
  },
  {
    id: "TXN-20261126-021",
    description: "Electricity bill payment",
    type: "debit",
    amount: 3120,
    status: "Failed",
    date: "2026-11-26T11:45:00.000Z",
  },
  {
    id: "TXN-20261125-006",
    description: "Refund from Razorpay",
    type: "credit",
    amount: 4450,
    status: "Success",
    date: "2026-11-25T16:20:00.000Z",
  },
  {
    id: "TXN-20261124-018",
    description: "UPI payment to Caffe Coffee",
    type: "debit",
    amount: 680,
    status: "Success",
    date: "2026-11-24T08:40:00.000Z",
  },
  {
    id: "TXN-20261123-003",
    description: "Client retainer",
    type: "credit",
    amount: 32000,
    status: "Pending",
    date: "2026-11-23T12:10:00.000Z",
  },
  {
    id: "TXN-20261122-011",
    description: "Wallet top-up from bank",
    type: "credit",
    amount: 15000,
    status: "Success",
    date: "2026-11-22T19:05:00.000Z",
  },
  {
    id: "TXN-20261121-027",
    description: "Subscription charge",
    type: "debit",
    amount: 999,
    status: "Failed",
    date: "2026-11-21T07:30:00.000Z",
  },
  {
    id: "TXN-20261120-004",
    description: "Transfer from Rohan Mehta",
    type: "credit",
    amount: 5600,
    status: "Success",
    date: "2026-11-20T15:50:00.000Z",
  },
  {
    id: "TXN-20261119-016",
    description: "Grocery payment",
    type: "debit",
    amount: 2340,
    status: "Success",
    date: "2026-11-19T10:15:00.000Z",
  },
  {
    id: "TXN-20261118-008",
    description: "Merchant settlement",
    type: "credit",
    amount: 41250.75,
    status: "Pending",
    date: "2026-11-18T13:25:00.000Z",
  },
  {
    id: "TXN-20261117-029",
    description: "ATM withdrawal",
    type: "debit",
    amount: 5000,
    status: "Success",
    date: "2026-11-17T17:45:00.000Z",
  },
  {
    id: "TXN-20261116-012",
    description: "Freelance payout",
    type: "credit",
    amount: 27500,
    status: "Success",
    date: "2026-11-16T11:00:00.000Z",
  },
  {
    id: "TXN-20261115-025",
    description: "Internet bill payment",
    type: "debit",
    amount: 1499,
    status: "Success",
    date: "2026-11-15T09:20:00.000Z",
  },
  {
    id: "TXN-20261114-007",
    description: "Wallet-to-wallet transfer",
    type: "debit",
    amount: 12000,
    status: "Failed",
    date: "2026-11-14T20:10:00.000Z",
  },
];

const REFERENCE_DATE = new Date("2026-11-29T23:59:59.000Z").getTime();
const PAGE_SIZE = 8;

function escapeCsv(value: string | number) {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export default function TransactionsPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<TransactionFilter>("all");
  const [dateRange, setDateRange] = useState<DateRangeFilter>("all");
  const [sort, setSort] = useState<SortOption>("newest");
  const [page, setPage] = useState(1);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();
    const rangeDays =
      dateRange === "7d" ? 7 : dateRange === "30d" ? 30 : dateRange === "90d" ? 90 : 0;
    const cutoff = REFERENCE_DATE - rangeDays * 24 * 60 * 60 * 1000;

    return transactions
      .filter((transaction) => {
        if (
          query &&
          !transaction.id.toLowerCase().includes(query) &&
          !transaction.description.toLowerCase().includes(query)
        ) {
          return false;
        }

        if (filter === "credit" && transaction.type !== "credit") {
          return false;
        }

        if (filter === "debit" && transaction.type !== "debit") {
          return false;
        }

        if (filter === "pending" && transaction.status !== "Pending") {
          return false;
        }

        if (filter === "failed" && transaction.status !== "Failed") {
          return false;
        }

        if (
          filter === "successful" &&
          transaction.status !== "Success"
        ) {
          return false;
        }

        if (rangeDays > 0 && new Date(transaction.date).getTime() < cutoff) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        const aTime = new Date(a.date).getTime();
        const bTime = new Date(b.date).getTime();

        if (sort === "oldest") return aTime - bTime;
        if (sort === "highest") return b.amount - a.amount;
        if (sort === "lowest") return a.amount - b.amount;
        return bTime - aTime;
      });
  }, [search, filter, dateRange, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visibleTransactions = filteredTransactions.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  function updateSearch(value: string) {
    setSearch(value);
    setExportMessage(null);
    setPage(1);
  }

  function updateFilter(value: TransactionFilter) {
    setFilter(value);
    setExportMessage(null);
    setPage(1);
  }

  function updateDateRange(value: DateRangeFilter) {
    setDateRange(value);
    setExportMessage(null);
    setPage(1);
  }

  function updateSort(value: SortOption) {
    setSort(value);
    setExportMessage(null);
    setPage(1);
  }

  function handleExport() {
    if (filteredTransactions.length === 0) {
      setExportMessage("No transactions to export for the current view.");
      return;
    }

    const header = [
      "Transaction ID",
      "Description",
      "Type",
      "Amount (INR)",
      "Status",
      "Date",
    ];
    const rows = filteredTransactions.map((transaction) => [
      transaction.id,
      transaction.description,
      transaction.type,
      transaction.amount,
      transaction.status,
      transaction.date,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    setExportMessage(
      `Exported ${filteredTransactions.length} transaction${filteredTransactions.length === 1 ? "" : "s"} to CSV.`,
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <div className="lg:pl-64">
        <Topbar
          title="Transactions"
          userName={profile.name}
          userEmail={profile.email}
        />

        <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
                Transactions
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Search, filter and review your wallet activity.
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              {filteredTransactions.length} of {transactions.length} transactions
            </p>
          </div>

          <div className="space-y-5">
            <TransactionSummary transactions={transactions} />

            <TransactionFilters
              search={search}
              onSearchChange={updateSearch}
              filter={filter}
              onFilterChange={updateFilter}
              dateRange={dateRange}
              onDateRangeChange={updateDateRange}
              sort={sort}
              onSortChange={updateSort}
              onExport={handleExport}
              exportMessage={exportMessage}
            />

            <TransactionTable
              transactions={visibleTransactions}
              onViewDetails={setSelectedTransaction}
            />

            <TransactionPagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </div>
        </main>
      </div>

      {selectedTransaction ? (
        <TransactionDetailsDialog
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
        />
      ) : null}
    </div>
  );
}
