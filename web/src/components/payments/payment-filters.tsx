"use client";

import { cn } from "cn";
import { Download, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { PaymentStatus } from "./types";

export type StatusFilter = "all" | PaymentStatus;
export type DateRangeFilter = "all" | "7d" | "30d" | "90d";
export type SortOption = "newest" | "oldest" | "highest" | "lowest";

interface PaymentFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: StatusFilter;
  onStatusChange: (value: StatusFilter) => void;
  dateRange: DateRangeFilter;
  onDateRangeChange: (value: DateRangeFilter) => void;
  sort: SortOption;
  onSortChange: (value: SortOption) => void;
}

const selectClassName =
  "h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "Success", label: "Success" },
  { value: "Pending", label: "Pending" },
  { value: "Failed", label: "Failed" },
  { value: "Refunded", label: "Refunded" },
];

export function PaymentFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  dateRange,
  onDateRangeChange,
  sort,
  onSortChange,
}: PaymentFiltersProps) {
  const [exportNote, setExportNote] = useState(false);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Filters</CardTitle>
        <CardDescription>Narrow down payments in the current view.</CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by Razorpay order ID or payment ID"
            aria-label="Search payments"
            className="pl-9"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <span className="text-xs text-muted-foreground">Status</span>
            <div
              role="group"
              aria-label="Payment status"
              className="mt-2 flex flex-wrap gap-1 rounded-lg bg-muted p-1"
            >
              {statusOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={status === option.value}
                  onClick={() => onStatusChange(option.value)}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                    status === option.value
                      ? "bg-background text-foreground ring-1 ring-foreground/10"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="payment-date-range" className="text-xs text-muted-foreground">
              Date range
            </label>
            <select
              id="payment-date-range"
              value={dateRange}
              onChange={(event) =>
                onDateRangeChange(event.target.value as DateRangeFilter)
              }
              className={cn(selectClassName, "mt-2")}
            >
              <option value="all">All dates</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
          </div>

          <div>
            <label htmlFor="payment-sort" className="text-xs text-muted-foreground">
              Sort by
            </label>
            <select
              id="payment-sort"
              value={sort}
              onChange={(event) => onSortChange(event.target.value as SortOption)}
              className={cn(selectClassName, "mt-2")}
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="highest">Highest amount</option>
              <option value="lowest">Lowest amount</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <p className="text-xs text-muted-foreground">
            Payment methods shown are illustrative preview data.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setExportNote(true)}
          >
            <Download aria-hidden="true" />
            Export CSV
          </Button>
        </div>

        {exportNote ? (
          <p
            role="status"
            className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground"
          >
            CSV export is a preview only. No file was created.
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
