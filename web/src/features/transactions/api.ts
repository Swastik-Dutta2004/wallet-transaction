import axios from "axios";
import { env } from "@/config/env";
import { api } from "@/lib/axios";
import { paiseToRupees } from "@/lib/money";

export interface RawTransaction {
  _id: string;
  type: "CREDIT" | "DEBIT" | "TRANSFER";
  amount: number;
  currency: string;
  status: "Success" | "Pending" | "Failed";
  description?: string | null;
  walletId?: string | null;
  senderWalletId?: string | null;
  receiverWalletId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionsResponse {
  message: string;
  limit: number;
  nextCursor: string | null;
  transactions: RawTransaction[];
}

export interface GetTransactionsParams {
  cursor?: string;
  limit?: number;
}

export type TransactionDirection = "credit" | "debit";

export interface DisplayTransaction {
  id: string;
  description: string;
  type: TransactionDirection;
  amount: number;
  status: RawTransaction["status"];
  date: string;
}

export async function getTransactions({
  cursor,
  limit = 50,
}: GetTransactionsParams = {}) {
  const response = await api.get<TransactionsResponse>(
    "/api/wallet/transactions",
    {
      params: {
        limit,
        ...(cursor ? { cursor } : {}),
      },
    },
  );

  return response.data;
}

function isSameWallet(value: unknown, walletId: string): boolean {
  return typeof value === "string" && value === walletId;
}

export function getTransactionDirection(
  transaction: RawTransaction,
  walletId: string,
): TransactionDirection {
  if (transaction.type === "CREDIT") return "credit";
  if (transaction.type === "DEBIT") return "debit";
  if (transaction.type === "TRANSFER") {
    return isSameWallet(transaction.receiverWalletId, walletId)
      ? "credit"
      : "debit";
  }

  return "debit";
}

function getTransactionDescription(
  transaction: RawTransaction,
  direction: TransactionDirection,
): string {
  const description = transaction.description?.trim();

  if (description) return description;
  if (transaction.type === "TRANSFER") {
    return direction === "credit" ? "Transfer received" : "Transfer sent";
  }

  return direction === "credit" ? "Wallet credit" : "Wallet debit";
}

export function toDisplayTransaction(
  transaction: RawTransaction,
  walletId: string,
): DisplayTransaction {
  const direction = getTransactionDirection(transaction, walletId);

  return {
    id: String(transaction._id),
    description: getTransactionDescription(transaction, direction),
    type: direction,
    amount: paiseToRupees(transaction.amount),
    status: transaction.status,
    date: transaction.createdAt,
  };
}

export function getTransactionsErrorMessage(error: unknown) {
  if (!env.apiUrl) {
    return "API URL is not configured. Set NEXT_PUBLIC_API_URL in web/.env.local and restart the frontend.";
  }

  if (axios.isAxiosError<{ message?: string }>(error)) {
    const message = error.response?.data?.message;

    if (typeof message === "string" && message.trim()) {
      return message;
    }

    if (error.response?.status === 404) {
      return "Wallet not found for this account.";
    }

    if (error.code === "ERR_NETWORK") {
      return "Cannot reach the API. Check the backend URL and CORS settings.";
    }
  }

  return "Could not load transactions. Please try again.";
}
