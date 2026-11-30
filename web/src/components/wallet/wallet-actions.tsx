import { cn } from "cn";
import { Plus, ReceiptText, WalletMinimal } from "lucide-react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const actions = [
  {
    id: "add",
    label: "Add Money",
    hint: "Move funds into this wallet.",
    href: "/add-money",
    icon: Plus,
  },
  {
    id: "transactions",
    label: "Transactions",
    hint: "Review your wallet activity.",
    href: "/transactions",
    icon: ReceiptText,
  },
  {
    id: "withdraw",
    label: "Withdraw",
    hint: "Move funds out of this wallet.",
    href: "/withdraw",
    icon: WalletMinimal,
  },
] as const;

export function WalletActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Wallet actions</CardTitle>
        <CardDescription>Choose what you want to do.</CardDescription>
      </CardHeader>

      <CardContent>
        <div className="grid gap-2">
          {actions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.id}
                href={action.href}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left text-sm font-medium transition-all",
                  "hover:border-primary/30 hover:bg-muted/60 hover:shadow-sm focus-visible:ring-3 focus-visible:ring-ring/50",
                )}
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-md bg-secondary text-secondary-foreground">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block">{action.label}</span>
                  <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                    {action.hint}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
