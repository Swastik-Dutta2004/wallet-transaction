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

type Range = "7 days" | "30 days" | "90 days";

const ranges: Range[] = ["7 days", "30 days", "90 days"];

const activity: Record<Range, { label: string; value: number }[]> = {
  "7 days": [
    { label: "M", value: 42 },
    { label: "T", value: 58 },
    { label: "W", value: 36 },
    { label: "T", value: 71 },
    { label: "F", value: 54 },
    { label: "S", value: 82 },
    { label: "S", value: 64 },
  ],
  "30 days": [
    { label: "W1", value: 48 },
    { label: "W2", value: 63 },
    { label: "W3", value: 41 },
    { label: "W4", value: 76 },
  ],
  "90 days": [
    { label: "Apr", value: 39 },
    { label: "May", value: 52 },
    { label: "Jun", value: 47 },
    { label: "Jul", value: 68 },
    { label: "Aug", value: 61 },
    { label: "Sep", value: 79 },
  ],
};

export function WalletActivity() {
  const [range, setRange] = useState<Range>("7 days");
  const bars = activity[range];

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
          aria-label={`Preview wallet activity for the last ${range}`}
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
          Chart uses preview data. Connect reporting when the activity endpoint is available.
        </p>
      </CardContent>
    </Card>
  );
}
