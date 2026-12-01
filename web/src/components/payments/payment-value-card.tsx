import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Payment } from "./types";

interface PaymentValueCardProps {
  payments: Payment[];
}

const formatINR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export function PaymentValueCard({ payments }: PaymentValueCardProps) {
  const successfulValue = payments
    .filter((payment) => payment.status === "Success")
    .reduce((total, payment) => total + payment.amount, 0);

  return (
    <Card className="relative overflow-hidden rounded-3xl bg-primary text-primary-foreground shadow-xl ring-1 ring-primary-foreground/10">
      <div
        className="pointer-events-none absolute -right-20 -top-24 size-56 rounded-full bg-emerald-300/10 blur-3xl"
        aria-hidden="true"
      />

      <CardHeader className="relative">
        <CardTitle className="text-sm font-normal text-primary-foreground/70">
          Total successful payment value
        </CardTitle>
        <CardDescription className="text-primary-foreground/60">
          Completed payments loaded from the server
        </CardDescription>
      </CardHeader>

      <CardContent className="relative pt-0">
        <p className="font-heading text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl lg:text-5xl">
          {formatINR.format(successfulValue)}
        </p>
        <p className="mt-4 text-xs text-primary-foreground/60">
          Excludes pending, failed and refunded payments.
        </p>
      </CardContent>
    </Card>
  );
}
