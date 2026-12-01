"use client";

import { cn } from "cn";
import { useState } from "react";
import ActivityTerrain from "@/components/kokonutui/activity-terrain";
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

function toDayKey(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString().slice(0, 10);
}

function shiftDayKey(dayKey: string, days: number) {
  const date = new Date(`${dayKey}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function buildDailyCounts(
  transactions: DisplayTransaction[],
  range: Range,
  referenceTime: number,
) {
  const days = range === "7 days" ? 7 : range === "30 days" ? 30 : 90;
  const endDate = new Date(referenceTime).toISOString().slice(0, 10);
  const indexByDay = new Map<string, number>();

  for (let index = 0; index < days; index++) {
    indexByDay.set(shiftDayKey(endDate, index - (days - 1)), index);
  }

  const counts = Array.from({ length: days }, () => 0);

  for (const transaction of transactions) {
    if (transaction.status !== "Success") continue;

    const dayKey = toDayKey(transaction.date);
    if (!dayKey) continue;

    const index = indexByDay.get(dayKey);
    if (index !== undefined) counts[index] += 1;
  }

  return { counts, endDate };
}

interface WalletActivityProps {
  transactions: DisplayTransaction[];
}

export function WalletActivity({ transactions }: WalletActivityProps) {
  const [range, setRange] = useState<Range>("7 days");
  const { counts, endDate } = buildDailyCounts(
    transactions,
    range,
    REFERENCE_TIME,
  );
  const hasActivity = counts.some((count) => count > 0);

  return (
    <Card>
      <CardHeader className="gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>Wallet activity</CardTitle>
          <CardDescription>
            Successful transactions recorded each day.
          </CardDescription>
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
        <ActivityTerrain
          data={counts}
          endDate={endDate}
          title="Daily activity"
          className={cn(
            "mx-auto max-w-none border-0 bg-transparent p-0 shadow-none dark:bg-transparent",
            "[--terrain-0:#eef3f1] [--terrain-1:#bfe9dc] [--terrain-2:#8ed8c2] [--terrain-3:#2b9e82] [--terrain-4:#0e3440]",
            "[--terrain-accent:#2b9e82] [--terrain-text:#5b6e74]",
            "dark:[--terrain-0:#15333b] dark:[--terrain-1:#174a45] dark:[--terrain-2:#2b9e82] dark:[--terrain-3:#79d6bb] dark:[--terrain-4:#d0f1e8]",
            "dark:[--terrain-accent:#4cc7a6] dark:[--terrain-text:#94aaa9]",
          )}
        />

        <p className="mt-4 text-xs text-muted-foreground">
          {hasActivity
            ? "Based on successful wallet transactions loaded in this view."
            : "No successful wallet activity in this period."}
        </p>
      </CardContent>
    </Card>
  );
}
