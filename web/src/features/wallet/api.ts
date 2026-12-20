import axios from "axios";
import { env } from "@/config/env";
import { api } from "@/lib/axios";

export interface Wallet {
  id: string;
  balance: number;
  reservedBalance: number;
  availableBalance: number;
  currency: string;
  status: "active" | "frozen";
}

export interface WalletResponse {
  wallet: Wallet;
}

export interface WalletRecipient {
  id: string;
  name: string;
  email: string;
}

export interface RecipientLookupResponse {
  recipient: WalletRecipient;
}

export interface TransferMoneyRequest {
  receiverId: string;
  amount: number;
  idempotencyKey: string;
}

export interface TransferMoneyResponse {
  message: string;
  transfer: {
    transactionId: string;
    amount: number;
    currency: string;
    status: "Success" | "Pending" | "Failed";
  };
}

export async function getWallet() {
  const response = await api.get<WalletResponse>("/api/wallet/get-wallet");
  return response.data;
}

export async function lookupRecipient(email: string) {
  const response = await api.get<RecipientLookupResponse>(
    "/api/wallet/recipient",
    {
      params: { email },
    },
  );

  return response.data;
}

export async function transferMoney({
  receiverId,
  amount,
  idempotencyKey,
}: TransferMoneyRequest) {
  const response = await api.post<TransferMoneyResponse>(
    "/api/wallet/transfer-money",
    { receiverId, amount },
    {
      headers: {
        "Idempotency-Key": idempotencyKey,
      },
    },
  );

  return response.data;
}

function createRandomIdempotencyKey(prefix: string) {
  const cryptoApi = globalThis.crypto;

  if (typeof cryptoApi?.randomUUID === "function") {
    return `${prefix}-${cryptoApi.randomUUID()}`;
  }

  if (typeof cryptoApi?.getRandomValues === "function") {
    const bytes = new Uint8Array(16);
    cryptoApi.getRandomValues(bytes);
    return `${prefix}-${Array.from(bytes, (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("")}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function createTransferIdempotencyKey() {
  return createRandomIdempotencyKey("transfer");
}

export function walletStatusLabel(status: Wallet["status"]): "Active" | "Frozen" {
  return status === "active" ? "Active" : "Frozen";
}

function getApiErrorMessage(
  error: unknown,
  fallback: string,
  notFoundMessage?: string,
) {
  if (!env.apiUrl) {
    return "API URL is not configured. Set NEXT_PUBLIC_API_URL in web/.env.local and restart the frontend.";
  }

  if (axios.isAxiosError<{ message?: string }>(error)) {
    const message = error.response?.data?.message;

    if (typeof message === "string" && message.trim()) {
      return message;
    }

    if (error.response?.status === 404 && notFoundMessage) {
      return notFoundMessage;
    }

    if (error.code === "ERR_NETWORK") {
      return "Cannot reach the API. Check the backend URL and CORS settings.";
    }
  }

  return fallback;
}

export function getWalletErrorMessage(error: unknown) {
  return getApiErrorMessage(
    error,
    "Could not load wallet details. Please try again.",
    "Wallet not found for this account.",
  );
}

export function getRecipientLookupErrorMessage(error: unknown) {
  return getApiErrorMessage(
    error,
    "Could not find that recipient. Please try again.",
    "Recipient not found.",
  );
}

export function getTransferErrorMessage(error: unknown) {
  return getApiErrorMessage(
    error,
    "Could not complete the transfer. Please try again.",
  );
}
