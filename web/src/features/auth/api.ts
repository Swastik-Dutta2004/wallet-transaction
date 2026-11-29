import axios from "axios";
import { env } from "@/config/env";
import { api } from "@/lib/axios";
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
} from "@/types/auth";

export async function registerUser(input: RegisterRequest) {
  const response = await api.post<RegisterResponse>(
    "/api/auth/registration",
    input,
  );
  return response.data;
}

export async function loginUser(input: LoginRequest) {
  const response = await api.post<LoginResponse>("/api/auth/login", input);
  return response.data;
}

export function getAuthErrorMessage(error: unknown) {
  if (!env.apiUrl) {
    return "API URL is not configured. Set NEXT_PUBLIC_API_URL in web/.env.local and restart the frontend.";
  }

  if (axios.isAxiosError<{ message?: string }>(error)) {
    const message = error.response?.data?.message;

    if (typeof message === "string" && message.trim()) {
      return message;
    }

    if (error.response?.status === 404) {
      return "API route not found. Check NEXT_PUBLIC_API_URL and make sure the Express API is running.";
    }

    if (error.code === "ERR_NETWORK") {
      return "Cannot reach the API. Check the backend URL and CORS settings.";
    }
  }

  return "Something went wrong. Please try again.";
}
