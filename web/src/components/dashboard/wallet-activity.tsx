"use client";

import { cn } from "cn";
import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { DisplayTransaction } from "@/features/transactions/api";

type Range = "7 days" | "30 days" | "90 days";

const ranges: Range[] = ["7 days", "30 days", "90 days"];
const DAY_MS = 24 * 60 * 60 * 1000;
const REFERENCE_TIME = Date.now();

interface Bar {
  label: string;
  value: number;
}

function getLabel(
  range: Range,
  index: number,
  bucketCount: number,
  now: number,
  bucketDays: number,
) {
  if (now === 0) {
    if (range === "7 days") return ["M", "T", "W", "T", "F", "S", "S"][index];
    if (range === "30 days") return `W${index + 1}`;
    return `P${index + 1}`;
  }

  if (range === "7 days") {
    return new Date(now - (6 - index) * DAY_MS).toLocaleDateString("en-IN", {
      weekday: "short",
    });
  }

  if (range === "30 days") return `W${index + 1}`;

  return new Date(
    now - (bucketCount - 1 - index) * bucketDays * DAY_MS,
  ).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

function buildBars(
  transactions: DisplayTransaction[],
  range: Range,
  referenceTime: number,
): Bar[] {
  const days = range === "7 days" ? 7 : range === "30 days" ? 30 : 90;
  const bucketDays = range === "7 days" ? 1 : range === "30 days" ? 7 : 15;
  const bucketCount = Math.ceil(days / bucketDays);
  const totals = Array.from({ length: bucketCount }, () => 0);
  const now = referenceTime;
  const start = now - days * DAY_MS;

  for (const transaction of transactions) {
    if (transaction.status !== "Success") continue;

    const timestamp = new Date(transaction.date).getTime();
    if (!Number.isFinite(timestamp) || timestamp < start || timestamp > now) {
      continue;
    }

    const indexFromNewest = Math.min(
      bucketCount - 1,
      Math.floor((now - timestamp) / (bucketDays * DAY_MS)),
    );
    const index = bucketCount - 1 - indexFromNewest;

    totals[index] += transaction.amount;
  }

  const max = Math.max(...totals, 1);

  return totals.map((total, index) => ({
    label: getLabel(range, index, bucketCount, now, bucketDays),
    value: Math.round((total / max) * 100),
  }));
}

interface WalletActivityProps {
  transactions: DisplayTransaction[];
}

export function WalletActivity({ transactions }: WalletActivityProps) {
  const [range, setRange] = useState<Range>("7 days");
  const bars = buildBars(transactions, range, REFERENCE_TIME);
  const hasActivity = bars.some((bar) => bar.value > 0);

  return (
    <Card>
      <CardHeader className="gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>Wallet activity</CardTitle>
          <CardDescription>Money in and out over the selected period.</CardDescription>
        </div>

        <div className="flex gap-1 rounded-lg bg-muted p-1" role="group" aria-label="Activity range">
          {ranges.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={range === option}
              onClick={() => setRange(option)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                range === option
                  ? "bg-background text-foreground ring-1 ring-foreground/10"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent>
        <div
          role="img"
          aria-label={`Wallet activity for the last ${range}, based on loaded transactions`}
          className="flex h-48 items-end gap-3 rounded-lg border-b border-l px-3 pt-4"
        >
          {bars.map((bar, index) => (
            <div key={`${range}-${index}`} className="flex h-full flex-1 flex-col justify-end gap-2">
              <div
                className={cn(
                  "w-full rounded-t-sm bg-chart-3/60",
                  index === bars.length - 1 && "bg-emerald-600/80",
                )}
                style={{ height: `${bar.value}%` }}
                aria-hidden="true"
              />
            </div>
          ))}
        </div>

        <div className="mt-2 flex gap-3 px-3 text-xs text-muted-foreground">
          {bars.map((bar, index) => (
            <span key={`${range}-label-${index}`} className="flex-1 text-center">
              {bar.label}
            </span>
          ))}
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          {hasActivity
            ? "Based on successful wallet transactions loaded in this view."
            : "No successful wallet activity in this period."}
        </p>
      </CardContent>
    </Card>
  );
}
