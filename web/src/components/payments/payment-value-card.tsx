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
    <Card className="rounded-2xl bg-primary text-primary-foreground ring-0">
      <CardHeader>
        <CardTitle className="text-sm font-normal text-primary-foreground/70">
          Total successful payment value
        </CardTitle>
        <CardDescription className="text-primary-foreground/60">
          Completed payments only
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-0">
        <p className="font-heading text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">
          {formatINR.format(successfulValue)}
        </p>
        <p className="mt-3 text-xs text-primary-foreground/60">
          Excludes pending, failed and refunded payments.
        </p>
      </CardContent>
    </Card>
  );
}
