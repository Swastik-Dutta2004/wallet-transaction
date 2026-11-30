import { cn } from "cn";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TransactionStatusBadge } from "./transaction-status";
import type { Transaction, TransactionType } from "./types";

interface TransactionTableProps {
  transactions: Transaction[];
  onViewDetails: (transaction: Transaction) => void;
}

const formatINR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const formatDate = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

function amountClass(type: TransactionType) {
  return type === "credit"
    ? "text-emerald-700 dark:text-emerald-400"
    : "text-foreground";
}

function amountPrefix(type: TransactionType) {
  return type === "credit" ? "+" : "−";
}

function TransactionTypeBadge({ type }: { type: TransactionType }) {
  const Icon = type === "credit" ? ArrowDownLeft : ArrowUpRight;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap",
        type === "credit"
          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
          : "bg-muted text-muted-foreground",
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {type === "credit" ? "Credit" : "Debit"}
    </span>
  );
}

export function TransactionTable({
  transactions,
  onViewDetails,
}: TransactionTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Transactions</CardTitle>
        <CardDescription>All wallet activity in the selected view.</CardDescription>
      </CardHeader>

      <CardContent>
        {transactions.length === 0 ? (
          <div className="rounded-lg border border-dashed py-12 text-center">
            <p className="text-sm font-medium">No transactions found</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different search or clear the filters.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto rounded-xl border md:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/45 text-left text-xs text-muted-foreground">
                    <th scope="col" className="pb-3 font-medium">
                      Transaction ID
                    </th>
                    <th scope="col" className="pb-3 font-medium">
                      Description
                    </th>
                    <th scope="col" className="pb-3 font-medium">
                      Type
                    </th>
                    <th scope="col" className="pb-3 text-right font-medium">
                      Amount
                    </th>
                    <th scope="col" className="pb-3 font-medium">
                      Status
                    </th>
                    <th scope="col" className="pb-3 font-medium">
                      Date
                    </th>
                    <th scope="col" className="pb-3 text-right font-medium">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y [&>tr]:transition-colors [&>tr:hover]:bg-muted/30">
                  {transactions.map((transaction) => (
                    <tr key={transaction.id} className="align-middle">
                      <td className="py-4 font-mono text-xs">{transaction.id}</td>
                      <td className="py-4 font-medium">{transaction.description}</td>
                      <td className="py-4">
                        <TransactionTypeBadge type={transaction.type} />
                      </td>
                      <td
                        className={cn(
                          "py-4 text-right font-heading font-semibold tabular-nums",
                          amountClass(transaction.type),
                        )}
                      >
                        {amountPrefix(transaction.type)}
                        {formatINR.format(transaction.amount)}
                      </td>
                      <td className="py-4">
                        <TransactionStatusBadge status={transaction.status} />
                      </td>
                      <td className="py-4 text-muted-foreground">
                        {formatDate.format(new Date(transaction.date))}
                      </td>
                      <td className="py-4 text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => onViewDetails(transaction)}
                        >
                          View Details
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y rounded-xl border px-4 py-1 md:hidden">
              {transactions.map((transaction) => (
                <div key={transaction.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-xs text-muted-foreground">
                        {transaction.id}
                      </p>
                      <p className="mt-1 text-sm font-medium">{transaction.description}</p>
                    </div>
                    <p
                      className={cn(
                        "shrink-0 font-heading text-sm font-semibold tabular-nums",
                        amountClass(transaction.type),
                      )}
                    >
                      {amountPrefix(transaction.type)}
                      {formatINR.format(transaction.amount)}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <TransactionTypeBadge type={transaction.type} />
                    <TransactionStatusBadge status={transaction.status} />
                    <span className="text-xs text-muted-foreground">
                      {formatDate.format(new Date(transaction.date))}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="ml-auto"
                      onClick={() => onViewDetails(transaction)}
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
