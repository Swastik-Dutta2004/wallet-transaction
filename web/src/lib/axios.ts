import axios from "axios";
import { env } from "@/config/env";

type UnauthorizedHandler = () => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;
let handlingUnauthorized = false;

export const api = axios.create({
  baseURL: env.apiUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(error);
    }

    const requestUrl = error.config?.url ?? "";
    const isAuthRequest = requestUrl.includes("/api/auth/");
    const isUnauthorized = error.response?.status === 401;

    if (isUnauthorized && !isAuthRequest && !handlingUnauthorized) {
      handlingUnauthorized = true;
      unauthorizedHandler?.();
    }

    return Promise.reject(error);
  },
);

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  unauthorizedHandler = handler;
}

export function setAuthToken(token: string | null) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    handlingUnauthorized = false;
    return;
  }

  delete api.defaults.headers.common.Authorization;
  handlingUnauthorized = true;
}
