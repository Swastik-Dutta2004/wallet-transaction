import axios from "axios";
import { env } from "@/config/env";
import { api } from "@/lib/axios";

const REQUEST_TIMEOUT_MS = 15_000;

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  status: string;
}

export interface CreateOrderResponse {
  message: string;
  keyId: string;
  order: RazorpayOrder;
}

export interface VerifyPaymentRequest {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface VerifyPaymentResponse {
  message: string;
  payment?: {
    paymentId: string;
    orderId: string;
    amount: number;
    currency: string;
  };
  wallet?: {
    balance: number;
    currency: string;
  };
}

export interface PaymentStatus {
  orderId: string;
  amount: number;
  currency: string;
  status: "SUCCESS" | "PENDING" | "FAILED";
  createdAt: string;
  updatedAt: string;
}

export interface PaymentStatusResponse {
  message: string;
  payment: PaymentStatus;
}

export async function createRazorpayOrder({
  amount,
  idempotencyKey,
}: {
  amount: number;
  idempotencyKey: string;
}) {
  const response = await api.post<CreateOrderResponse>(
    "/api/payment/create-order",
    { amount },
    {
      headers: {
        "Idempotency-Key": idempotencyKey,
      },
      timeout: REQUEST_TIMEOUT_MS,
    },
  );

  return response.data;
}

export async function verifyRazorpayPayment(payload: VerifyPaymentRequest) {
  const response = await api.post<VerifyPaymentResponse>(
    "/api/payment/verify",
    payload,
    { timeout: REQUEST_TIMEOUT_MS },
  );

  return response.data;
}

export async function getPaymentStatus(orderId: string) {
  const response = await api.get<PaymentStatusResponse>(
    `/api/payment/status/${encodeURIComponent(orderId)}`,
    { timeout: REQUEST_TIMEOUT_MS },
  );

  return response.data;
}

export function getAddMoneyErrorMessage(
  error: unknown,
  fallback = "Could not complete the payment. Please try again.",
) {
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

  return fallback;
}
