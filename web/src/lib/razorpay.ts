const CHECKOUT_SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";

export interface RazorpayCheckoutResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface RazorpayFailureResponse {
  error?: {
    code?: string;
    description?: string;
    source?: string;
    step?: string;
    reason?: string;
    metadata?: {
      order_id?: string;
      payment_id?: string;
    };
  };
}

export type RazorpayCheckoutMethod = "upi" | "card" | "netbanking";

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  method?: RazorpayCheckoutMethod;
  prefill?: {
    name?: string;
    email?: string;
  };
  theme?: {
    color?: string;
  };
  modal?: {
    confirm_close?: boolean;
    ondismiss?: () => void;
  };
  handler: (response: RazorpayCheckoutResponse) => void | Promise<void>;
}

interface RazorpayInstance {
  open(): void;
  close(): void;
  on(
    event: "payment.failed",
    handler: (response: RazorpayFailureResponse) => void,
  ): void;
}

interface RazorpayConstructor {
  new (options: RazorpayCheckoutOptions): RazorpayInstance;
}

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

let checkoutLoadPromise: Promise<RazorpayConstructor> | null = null;

export function loadRazorpayCheckout(): Promise<RazorpayConstructor> {
  if (typeof window === "undefined") {
    return Promise.reject(
      new Error("Checkout can only be opened in a browser."),
    );
  }

  if (window.Razorpay) {
    return Promise.resolve(window.Razorpay);
  }

  if (checkoutLoadPromise) {
    return checkoutLoadPromise;
  }

  checkoutLoadPromise = new Promise<RazorpayConstructor>((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${CHECKOUT_SCRIPT_URL}"]`,
    );
    const createdByLoader = !existingScript;
    const script = existingScript ?? document.createElement("script");

    const fail = (message: string) => {
      if (createdByLoader) {
        script.remove();
      }
      checkoutLoadPromise = null;
      reject(new Error(message));
    };

    script.onload = () => {
      if (window.Razorpay) {
        resolve(window.Razorpay);
        return;
      }

      fail("Razorpay Checkout could not be initialized.");
    };

    script.onerror = () => {
      fail("Could not load Razorpay Checkout. Check your network connection.");
    };

    if (!existingScript) {
      script.src = CHECKOUT_SCRIPT_URL;
      script.async = true;
      document.body.appendChild(script);
    }
  });

  return checkoutLoadPromise;
}
