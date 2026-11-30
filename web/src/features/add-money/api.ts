import axios from "axios";
import { env } from "@/config/env";
import { api } from "@/lib/axios";

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  status: string;
}

export interface CreateOrderResponse {
  message: string;
  order: RazorpayOrder;
}

export interface VerifyPaymentRequest {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface VerifyPaymentResponse {
  message: string;
  payment: {
    paymentId: string;
    orderId: string;
    amount: number;
    currency: string;
  };
  wallet: {
    balance: number;
    currency: string;
  };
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
    },
  );

  return response.data;
}

export async function verifyRazorpayPayment(payload: VerifyPaymentRequest) {
  const response = await api.post<VerifyPaymentResponse>(
    "/api/payment/verify",
    payload,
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
    const message = error.response?.data?.message;

    if (typeof message === "string" && message.trim()) {
      return message;
    }

    if (error.response?.status === 401) {
      return "Your session has expired. Sign in again to continue.";
    }

    if (error.code === "ERR_NETWORK") {
      return "Cannot reach the API. Check the backend URL and CORS settings.";
    }
  }

  return fallback;
}
