"use client";

import { useMemo, useRef, useState } from "react";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  TransactionDataState,
  type TransactionData,
} from "@/components/transactions/transaction-data-state";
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
import { WalletDataState } from "@/components/wallet/wallet-data-state";
import { useAuth } from "@/features/auth/context/auth-context";
import { getTransactionsErrorMessage } from "@/features/transactions/api";

const DAY_MS = 24 * 60 * 60 * 1000;
const REFERENCE_TIME = Date.now();
const PAGE_SIZE = 8;

function escapeCsv(value: string | number) {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function TransactionsContent({
  transactions,
  hasMore,
  fetchNextPage,
  isFetchingNextPage,
}: TransactionData) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<TransactionFilter>("all");
  const [dateRange, setDateRange] = useState<DateRangeFilter>("all");
  const [sort, setSort] = useState<SortOption>("newest");
  const [page, setPage] = useState(1);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);
  const [loadMoreError, setLoadMoreError] = useState<unknown>(null);
  const loadingMoreRef = useRef(false);

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();
    const rangeDays =
      dateRange === "7d" ? 7 : dateRange === "30d" ? 30 : dateRange === "90d" ? 90 : 0;
    const cutoff = REFERENCE_TIME - rangeDays * DAY_MS;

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

        if (filter === "successful" && transaction.status !== "Success") {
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
  }, [search, filter, dateRange, sort, transactions]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visibleTransactions = filteredTransactions.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const showLoadMore = hasMore && currentPage >= totalPages;

  function handlePageChange(nextPage: number) {
    if (nextPage >= 1 && nextPage <= totalPages) {
      setPage(nextPage);
    }
  }

  async function handleLoadMore() {
    if (!hasMore || isFetchingNextPage || loadingMoreRef.current) return;

    loadingMoreRef.current = true;
    setLoadMoreError(null);

    try {
      await fetchNextPage();
    } catch (error) {
      setLoadMoreError(error);
    } finally {
      loadingMoreRef.current = false;
    }
  }

  function updateSearch(value: string) {
    setSearch(value);
    setExportMessage(null);
    setLoadMoreError(null);
    setPage(1);
  }

  function updateFilter(value: TransactionFilter) {
    setFilter(value);
    setExportMessage(null);
    setLoadMoreError(null);
    setPage(1);
  }

  function updateDateRange(value: DateRangeFilter) {
    setDateRange(value);
    setExportMessage(null);
    setLoadMoreError(null);
    setPage(1);
  }

  function updateSort(value: SortOption) {
    setSort(value);
    setExportMessage(null);
    setLoadMoreError(null);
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
    <>
      <p className="mb-4 text-xs text-muted-foreground">
        {filteredTransactions.length} of {transactions.length} loaded transactions
        {hasMore ? " (more available)" : ""}
      </p>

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

        {filteredTransactions.length > 0 ? (
          <TransactionPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        ) : null}

        {showLoadMore ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-3">
            <p className="text-sm text-muted-foreground">
              {filteredTransactions.length === 0
                ? "No matching transactions in the loaded results. Load more to keep searching."
                : "You have reached the end of the loaded matches. Load more to continue."}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleLoadMore()}
              disabled={isFetchingNextPage}
            >
              {isFetchingNextPage ? "Loading more..." : "Load more transactions"}
            </Button>
          </div>
        ) : null}

        {loadMoreError ? (
          <Alert variant="destructive">
            <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
              <span>{getTransactionsErrorMessage(loadMoreError)}</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleLoadMore()}
                disabled={isFetchingNextPage}
              >
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : null}
      </div>

      {selectedTransaction ? (
        <TransactionDetailsDialog
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
        />
      ) : null}
    </>
  );
}

export default function TransactionsPage() {
  const { user } = useAuth();
  const displayName = user?.name?.trim() || "Wallet user";
  const displayEmail = user?.email || "No email";

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <div className="lg:pl-64">
        <Topbar
          title="Transactions"
          userName={displayName}
          userEmail={displayEmail}
        />

        <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
                Transactions
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Search, filter and review your wallet activity.
              </p>
            </div>
          </div>

          <WalletDataState>
            {(wallet) => (
              <TransactionDataState walletId={wallet.id} limit={100}>
                {(data) => <TransactionsContent {...data} />}
              </TransactionDataState>
            )}
          </WalletDataState>
        </main>
      </div>
    </div>
  );
}
