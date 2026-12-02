export type PaymentStatus = "Success" | "Pending" | "Failed" | "Refunded";

export type PaymentRefundStatus = "CREATED" | "PENDING" | "PROCESSED" | "FAILED";

export interface PaymentRefund {
  // Internal Refund document id. This is what the reconcile endpoint needs.
  id: string;
  razorpayRefundId?: string | null;
  amount: number;
  date: string;
  reason?: string | null;
  status: PaymentRefundStatus;
}

export interface Payment {
  id: string;
  orderId: string;
  paymentId: string | null;
  // Internal Payment document id used by POST /api/payment/refund.
  // `paymentId` above is the Razorpay payment id.
  refundablePaymentId: string | null;
  description: string;
  amount: number;
  currency: string;
  method: string | null;
  status: PaymentStatus;
  createdAt: string;
  updatedAt: string;
  // Latest completed refund, kept for compatibility.
  refund?: PaymentRefund;
  // All refunds, including pending reservations.
  refunds: PaymentRefund[];
  // Server-authoritative refund totals in rupees.
  refundedAmount: number | null;
  reservedRefundAmount: number | null;
  refundableAmount: number | null;
}
