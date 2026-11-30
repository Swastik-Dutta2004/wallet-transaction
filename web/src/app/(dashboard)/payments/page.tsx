"use client";

import { useMemo, useState } from "react";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";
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

const profile = {
  name: "Aarav Sharma",
  email: "aarav.sharma@example.com",
};

const payments: Payment[] = [
  {
    id: "payment_1",
    orderId: "order_20261128_8F42A1",
    paymentId: "pay_8F42A1K9",
    description: "Website design milestone",
    amount: 49900,
    method: "UPI · HDFC •••• 4218",
    status: "Success",
    createdAt: "2026-11-28T15:20:00.000Z",
  },
  {
    id: "payment_2",
    orderId: "order_20261128_2C71B4",
    paymentId: null,
    description: "Premium plan subscription",
    amount: 12499,
    method: "Card · Visa •••• 2046",
    status: "Pending",
    createdAt: "2026-11-28T11:05:00.000Z",
  },
  {
    id: "payment_3",
    orderId: "order_20261127_6D09E3",
    paymentId: "pay_6D09E3Q2",
    description: "Razorpay settlement",
    amount: 8750,
    method: "Netbanking · ICICI",
    status: "Success",
    createdAt: "2026-11-27T18:35:00.000Z",
  },
  {
    id: "payment_4",
    orderId: "order_20261127_9A14F8",
    paymentId: null,
    description: "Domain renewal",
    amount: 3299,
    method: "Card · Mastercard •••• 7319",
    status: "Failed",
    createdAt: "2026-11-27T09:45:00.000Z",
  },
  {
    id: "payment_5",
    orderId: "order_20261126_4B52C7",
    paymentId: "pay_4B52C7M5",
    description: "Event ticket booking",
    amount: 15600,
    method: "UPI · SBI •••• 8802",
    status: "Refunded",
    createdAt: "2026-11-26T17:10:00.000Z",
    refund: {
      id: "rfd_4B52C7",
      amount: 15600,
      date: "2026-11-27T12:30:00.000Z",
      reason: "Customer requested cancellation",
    },
  },
  {
    id: "payment_6",
    orderId: "order_20261126_1E88D2",
    paymentId: "pay_1E88D2V4",
    description: "UPI payment from Neha",
    amount: 2400,
    method: "UPI · Axis •••• 6601",
    status: "Success",
    createdAt: "2026-11-26T08:25:00.000Z",
  },
  {
    id: "payment_7",
    orderId: "order_20261125_7F31A9",
    paymentId: "pay_7F31A9L3",
    description: "Merchant payout",
    amount: 68000,
    method: "Netbanking · HDFC",
    status: "Success",
    createdAt: "2026-11-25T14:55:00.000Z",
  },
  {
    id: "payment_8",
    orderId: "order_20261125_3H62K1",
    paymentId: null,
    description: "Consulting invoice",
    amount: 11200,
    method: "UPI · Kotak •••• 1194",
    status: "Pending",
    createdAt: "2026-11-25T10:15:00.000Z",
  },
  {
    id: "payment_9",
    orderId: "order_20261124_5J73M8",
    paymentId: "pay_5J73M8N6",
    description: "Cloud hosting renewal",
    amount: 999,
    method: "Card · Visa •••• 2046",
    status: "Success",
    createdAt: "2026-11-24T07:40:00.000Z",
  },
  {
    id: "payment_10",
    orderId: "order_20261124_0P19Q7",
    paymentId: null,
    description: "Mobile recharge",
    amount: 4499,
    method: "UPI · SBI •••• 8802",
    status: "Failed",
    createdAt: "2026-11-24T06:20:00.000Z",
  },
  {
    id: "payment_11",
    orderId: "order_20261123_2R84S5",
    paymentId: "pay_2R84S5T1",
    description: "Freelance payment",
    amount: 32500,
    method: "Wallet balance",
    status: "Success",
    createdAt: "2026-11-23T16:05:00.000Z",
  },
  {
    id: "payment_12",
    orderId: "order_20261122_6T95U3",
    paymentId: "pay_6T95U3W8",
    description: "Course purchase",
    amount: 7499,
    method: "Card · Visa •••• 2046",
    status: "Refunded",
    createdAt: "2026-11-22T13:45:00.000Z",
    refund: {
      id: "rfd_6T95U3",
      amount: 7499,
      date: "2026-11-23T09:10:00.000Z",
      reason: "Duplicate charge",
    },
  },
  {
    id: "payment_13",
    orderId: "order_20261121_8V16X4",
    paymentId: "pay_8V16X4Y7",
    description: "Grocery order",
    amount: 1890,
    method: "UPI · ICICI •••• 3320",
    status: "Success",
    createdAt: "2026-11-21T19:30:00.000Z",
  },
  {
    id: "payment_14",
    orderId: "order_20261120_1W27Z9",
    paymentId: "pay_1W27Z9A2",
    description: "Design retainer",
    amount: 9120,
    method: "Netbanking · SBI",
    status: "Success",
    createdAt: "2026-11-20T11:00:00.000Z",
  },
  {
    id: "payment_15",
    orderId: "order_20261119_4A38B6",
    paymentId: null,
    description: "Equipment purchase",
    amount: 27500,
    method: "Card · Mastercard •••• 7319",
    status: "Pending",
    createdAt: "2026-11-19T15:25:00.000Z",
  },
  {
    id: "payment_16",
    orderId: "order_20261118_7B49C1",
    paymentId: "pay_7B49C1D3",
    description: "Transfer from Aman",
    amount: 5600,
    method: "UPI · HDFC •••• 4218",
    status: "Success",
    createdAt: "2026-11-18T18:40:00.000Z",
  },
  {
    id: "payment_17",
    orderId: "order_20261117_9C50D2",
    paymentId: null,
    description: "Subscription charge",
    amount: 1350,
    method: "Wallet balance",
    status: "Failed",
    createdAt: "2026-11-17T08:55:00.000Z",
  },
  {
    id: "payment_18",
    orderId: "order_20261116_2D61E4",
    paymentId: "pay_2D61E4F5",
    description: "Product launch payment",
    amount: 41000,
    method: "Netbanking · ICICI",
    status: "Success",
    createdAt: "2026-11-16T12:15:00.000Z",
  },
];

const REFERENCE_DATE = new Date("2026-11-29T23:59:59.000Z").getTime();
const PAGE_SIZE = 8;

export default function PaymentsPage() {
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
    const cutoff = REFERENCE_DATE - rangeDays * 24 * 60 * 60 * 1000;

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
  }, [search, status, dateRange, sort]);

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
    <div className="min-h-screen bg-background">
      <Sidebar />

      <div className="lg:pl-64">
        <Topbar
          title="Payments"
          userName={profile.name}
          userEmail={profile.email}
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
              {filteredPayments.length} of {payments.length} payments
            </p>
          </div>

          <div className="space-y-5">
            <PaymentSummary payments={payments} />

            <div className="grid items-stretch gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
              <PaymentValueCard payments={payments} />
              <div className="rounded-2xl border bg-card p-5 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">Preview data</p>
                <p className="mt-2">
                  Order IDs and payment IDs are sample values. Payment methods
                  are illustrative only and do not represent enabled backend
                  capabilities.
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
          </div>
        </main>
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
