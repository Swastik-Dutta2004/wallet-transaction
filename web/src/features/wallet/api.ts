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

export async function getWallet() {
  const response = await api.get<WalletResponse>("/api/wallet/get-wallet");
  return response.data;
}

export function walletStatusLabel(status: Wallet["status"]): "Active" | "Frozen" {
  return status === "active" ? "Active" : "Frozen";
}

export function getWalletErrorMessage(error: unknown) {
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

  return "Could not load wallet details. Please try again.";
}
