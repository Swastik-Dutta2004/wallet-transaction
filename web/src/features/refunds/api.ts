import axios from "axios";
import { env } from "@/config/env";
import { api } from "@/lib/axios";

const CREATE_TIMEOUT_MS = 30_000;
const RECONCILE_TIMEOUT_MS = 30_000;

export type RefundStatus = "CREATED" | "PENDING" | "PROCESSED" | "FAILED";

export interface BackendRefund {
  id?: string;
  razorpayRefundId?: string | null;
  paymentId?: string;
  razorpayPaymentId?: string;
  amount?: number;
  currency?: string;
  status: RefundStatus;
  requiresReconciliation?: boolean;
  failureReason?: string | null;
  createdAt?: string;
  finalizedAt?: string | null;
}

export interface CreateRefundResponse {
  message: string;
  refund?: BackendRefund;
  requiresReconciliation?: boolean;
  wallet?: {
    balance: number;
    currency: string;
  };
  payment?: {
    amount: number;
    refundedAmount: number;
    reservedRefundAmount: number;
    refundableAmount: number;
  };
}

export interface ReconcileRefundResponse {
  message: string;
  refund?: BackendRefund;
  requiresReconciliation?: boolean;
}

export interface CreateRefundInput {
  // Internal Payment document id from GET /api/payment/history.
  paymentId: string;
  // RUPEES. The backend converts this to paise.
  amount: number;
  reason?: string;
  idempotencyKey: string;
}

export function createRefundIdempotencyKey(): string {
  const cryptoApi = globalThis.crypto;

  if (typeof cryptoApi?.randomUUID === "function") {
    return cryptoApi.randomUUID();
  }

  if (typeof cryptoApi?.getRandomValues === "function") {
    const bytes = new Uint8Array(16);
    cryptoApi.getRandomValues(bytes);

    return `refund-${Array.from(bytes, (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("")}`;
  }

  throw new Error("Secure random number generation is unavailable.");
}

export async function createRefund({
  paymentId,
  amount,
  reason,
  idempotencyKey,
}: CreateRefundInput): Promise<CreateRefundResponse> {
  const response = await api.post<CreateRefundResponse>(
    "/api/payment/refund",
    {
      paymentId,
      amount,
      ...(reason ? { reason } : {}),
    },
    {
      headers: {
        "Idempotency-Key": idempotencyKey,
      },
      timeout: CREATE_TIMEOUT_MS,
    },
  );

  return response.data;
}

export async function reconcileRefund(
  refundId: string,
): Promise<ReconcileRefundResponse> {
  const response = await api.post<ReconcileRefundResponse>(
    `/api/payment/refund/${encodeURIComponent(refundId)}/reconcile`,
    undefined,
    { timeout: RECONCILE_TIMEOUT_MS },
  );

  return response.data;
}

export function isRetryableRefundError(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false;

  if (!error.response) return true;

  const status = error.response.status;

  return status === 503 || status >= 500;
}

export function getRefundErrorMessage(
  error: unknown,
  fallback = "Could not process the refund. Please try again.",
): string {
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
      return "The refund request timed out. Do not submit a new request; retry with the same key instead.";
    }

    if (error.code === "ERR_NETWORK") {
      return "Cannot reach the API. Check the backend URL and CORS settings.";
    }
  }

  if (error instanceof Error && error.message.includes("Secure random")) {
    return error.message;
  }

  return fallback;
}

export function refundStatusLabel(status: RefundStatus): string {
  switch (status) {
    case "CREATED":
      return "Submitted";
    case "PENDING":
      return "Pending";
    case "PROCESSED":
      return "Completed";
    case "FAILED":
      return "Failed";
  }
}
