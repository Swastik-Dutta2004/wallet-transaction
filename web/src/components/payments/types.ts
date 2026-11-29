export type PaymentStatus = "Success" | "Pending" | "Failed" | "Refunded";

export interface PaymentRefund {
  id: string;
  amount: number;
  date: string;
  reason?: string;
}

export interface Payment {
  id: string;
  orderId: string;
  paymentId: string | null;
  description: string;
  amount: number;
  method: string;
  status: PaymentStatus;
  createdAt: string;
  refund?: PaymentRefund;
}
