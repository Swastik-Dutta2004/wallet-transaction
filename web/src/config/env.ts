const rawApiUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
const rawRazorpayKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "";

export const env = {
  apiUrl: rawApiUrl.replace(/\/+$/, ""),
  razorpayKeyId: rawRazorpayKeyId.trim(),
} as const;
