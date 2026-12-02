import axios from "axios";
import type { Payment, PaymentRefund } from "@/components/payments/types";
import { env } from "@/config/env";
import { api } from "@/lib/axios";
import { paiseToRupees } from "@/lib/money";

const REQUEST_TIMEOUT_MS = 15_000;

export interface RawPaymentRefund {
  id: string;
  razorpayRefundId?: string | null;
  amount: number;
  date: string;
  reason?: string | null;
  status?: PaymentRefund["status"];
}

export interface RawPayment {
  id: string;
  orderId: string;
  paymentId: string | null;
  refundablePaymentId: string | null;
  description: string;
  amount: number;
  currency: string;
  method: string | null;
  status: Payment["status"];
  createdAt: string;
  updatedAt: string;
  refund?: RawPaymentRefund;
  refunds?: RawPaymentRefund[];
  refundedAmount?: number | null;
  reservedRefundAmount?: number | null;
  refundableAmount?: number | null;
}

export interface PaymentHistoryResponse {
  message: string;
  limit: number;
  nextCursor: string | null;
  payments: RawPayment[];
}

export interface GetPaymentHistoryParams {
  cursor?: string;
  limit?: number;
}

export interface PaymentHistoryPage {
  nextCursor: string | null;
  payments: Payment[];
}

export async function getPaymentHistory({
  cursor,
  limit = 50,
}: GetPaymentHistoryParams): Promise<PaymentHistoryPage> {
  const response = await api.get<PaymentHistoryResponse>("/api/payment/history", {
    params: {
      limit,
      ...(cursor ? { cursor } : {}),
    },
    timeout: REQUEST_TIMEOUT_MS,
  });

  return {
    nextCursor: response.data.nextCursor,
    payments: response.data.payments.map(toDisplayPayment),
  };
}

function toDisplayRefund(refund: RawPaymentRefund): PaymentRefund {
  return {
    id: refund.id,
    razorpayRefundId: refund.razorpayRefundId ?? null,
    amount: paiseToRupees(refund.amount),
    date: refund.date,
    reason: refund.reason,
    // Older responses only returned completed refunds.
    status: refund.status ?? "PROCESSED",
  };
}

export function toDisplayPayment(payment: RawPayment): Payment {
  const refunds = (
    payment.refunds ?? (payment.refund ? [payment.refund] : [])
  ).map(toDisplayRefund);
  const latestProcessed =
    payment.refund !== undefined
      ? toDisplayRefund(payment.refund)
      : refunds.find((refund) => refund.status === "PROCESSED");

  return {
    id: payment.id,
    orderId: payment.orderId,
    paymentId: payment.paymentId,
    refundablePaymentId: payment.refundablePaymentId,
    description: payment.description,
    amount: paiseToRupees(payment.amount),
    currency: payment.currency,
    method: payment.method,
    status: payment.status,
    createdAt: payment.createdAt,
    updatedAt: payment.updatedAt,
    refunds,
    refundedAmount:
      payment.refundedAmount === undefined || payment.refundedAmount === null
        ? null
        : paiseToRupees(payment.refundedAmount),
    reservedRefundAmount:
      payment.reservedRefundAmount === undefined ||
      payment.reservedRefundAmount === null
        ? null
        : paiseToRupees(payment.reservedRefundAmount),
    refundableAmount:
      payment.refundableAmount === undefined ||
      payment.refundableAmount === null
        ? null
        : paiseToRupees(payment.refundableAmount),
    ...(latestProcessed ? { refund: latestProcessed } : {}),
  };
}

export function getPaymentsErrorMessage(error: unknown) {
  if (!env.apiUrl) {
    return "API URL is not configured. Set NEXT_PUBLIC_API_URL in web/.env.local and restart the frontend.";
  }

  if (axios.isAxiosError<{ message?: string }>(error)) {
    if (error.response?.status === 401) {
      return "Your session has expired. Sign in again to continue.";
    }

    const message = error.response?.data?.message;

    if (typeof message === "string" && message.trim()) {
      return message;
    }

    if (error.code === "ECONNABORTED") {
      return "The request timed out. Please try again.";
    }

    if (error.code === "ERR_NETWORK") {
      return "Cannot reach the API. Check the backend URL and CORS settings.";
    }
  }

  return "Could not load payments. Please try again.";
}
