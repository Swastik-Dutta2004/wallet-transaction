"use client";

import { LoaderCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { PaymentDataState } from "@/components/payments/payment-data-state";
import {
  PaymentFilters,
  type DateRangeFilter,
  type SortOption,
  type StatusFilter,
} from "@/components/payments/payment-filters";
import { PaymentDetailsDialog } from "@/components/payments/payment-details-dialog";
import { PaymentPagination } from "@/components/payments/payment-pagination";
import { PaymentSummary } from "@/components/payments/payment-summary";
import { PaymentTable } from "@/components/payments/payment-table";
import { PaymentValueCard } from "@/components/payments/payment-value-card";
import type { Payment } from "@/components/payments/types";
import { useAuth } from "@/features/auth/context/auth-context";
import { Button } from "@/components/ui/button";

const PAGE_SIZE = 8;
const REFERENCE_TIME = Date.now();

interface PaymentsContentProps {
  payments: Payment[];
  hasMore: boolean;
  onLoadMore: () => Promise<void>;
  isLoadingMore: boolean;
}

function PaymentsContent({
  payments,
  hasMore,
  onLoadMore,
  isLoadingMore,
}: PaymentsContentProps) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [dateRange, setDateRange] = useState<DateRangeFilter>("all");
  const [sort, setSort] = useState<SortOption>("newest");
  const [page, setPage] = useState(1);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  const filteredPayments = useMemo(() => {
    const query = search.trim().toLowerCase();
    const rangeDays =
      dateRange === "7d" ? 7 : dateRange === "30d" ? 30 : dateRange === "90d" ? 90 : 0;
    const cutoff = REFERENCE_TIME - rangeDays * 24 * 60 * 60 * 1000;

    return payments
      .filter((payment) => {
        if (
          query &&
          !payment.orderId.toLowerCase().includes(query) &&
          !(payment.paymentId ?? "").toLowerCase().includes(query)
        ) {
          return false;
        }

        if (status !== "all" && payment.status !== status) {
          return false;
        }

        if (rangeDays > 0 && new Date(payment.createdAt).getTime() < cutoff) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        const aTime = new Date(a.createdAt).getTime();
        const bTime = new Date(b.createdAt).getTime();

        if (sort === "oldest") return aTime - bTime;
        if (sort === "highest") return b.amount - a.amount;
        if (sort === "lowest") return a.amount - b.amount;
        return bTime - aTime;
      });
  }, [payments, search, status, dateRange, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredPayments.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visiblePayments = filteredPayments.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  function updateSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function updateStatus(value: StatusFilter) {
    setStatus(value);
    setPage(1);
  }

  function updateDateRange(value: DateRangeFilter) {
    setDateRange(value);
    setPage(1);
  }

  function updateSort(value: SortOption) {
    setSort(value);
    setPage(1);
  }

  return (
    <div className="space-y-5">
      <PaymentSummary payments={payments} />

      <div className="grid items-stretch gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <PaymentValueCard payments={payments} />
        <div className="rounded-2xl border bg-card p-5 text-sm text-muted-foreground">
          <p className="font-medium text-foreground">Server-backed history</p>
          <p className="mt-2">
            Order IDs, payment IDs, amounts, statuses and refund details come
            from your authenticated payment history. Payment methods are not
            recorded by the current add-money flow.
          </p>
        </div>
      </div>

      <PaymentFilters
        search={search}
        onSearchChange={updateSearch}
        status={status}
        onStatusChange={updateStatus}
        dateRange={dateRange}
        onDateRangeChange={updateDateRange}
        sort={sort}
        onSortChange={updateSort}
      />

      <PaymentTable
        payments={visiblePayments}
        onViewDetails={setSelectedPayment}
      />

      <PaymentPagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setPage}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          {filteredPayments.length} of {payments.length} loaded payments
        </p>

        {hasMore ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void onLoadMore()}
            disabled={isLoadingMore}
          >
            {isLoadingMore ? (
              <>
                <LoaderCircle className="animate-spin" aria-hidden="true" />
                Loading more...
              </>
            ) : (
              "Load more from server"
            )}
          </Button>
        ) : null}
      </div>

      {selectedPayment ? (
        <PaymentDetailsDialog
          payment={selectedPayment}
          onClose={() => setSelectedPayment(null)}
        />
      ) : null}
    </div>
  );
}

export default function PaymentsPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <div className="lg:pl-64">
        <Topbar
          title="Payments"
          userName={user?.name ?? ""}
          userEmail={user?.email ?? ""}
        />

        <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
                Payments
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Review Razorpay orders, payment IDs and payment activity.
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              History is loaded from your authenticated account.
            </p>
          </div>

          <PaymentDataState userId={user?.id} limit={50}>
            {({ payments, hasMore, fetchNextPage, isFetchingNextPage }) => (
              <PaymentsContent
                payments={payments}
                hasMore={hasMore}
                onLoadMore={fetchNextPage}
                isLoadingMore={isFetchingNextPage}
              />
            )}
          </PaymentDataState>
        </main>
      </div>
    </div>
  );
}
