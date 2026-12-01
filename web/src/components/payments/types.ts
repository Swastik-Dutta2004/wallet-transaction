export type PaymentStatus = "Success" | "Pending" | "Failed" | "Refunded";

export interface PaymentRefund {
  id: string;
  amount: number;
  date: string;
  reason?: string | null;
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
  refund?: PaymentRefund;
}
