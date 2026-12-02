import type { Metadata } from "next";
import { Suspense } from "react";
import { Providers } from "./providers";
import "./globals.css";
import { Geist } from "next/font/google";
import { RouteLoadingIndicator } from "@/components/route-loading-indicator";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: "Wallet",
  description: "Frontend for the wallet and payment gateway API.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("font-sans", geist.variable)}
    >
      <body>
        <Providers>
          <Suspense fallback={null}>
            <RouteLoadingIndicator />
          </Suspense>
          {children}
        </Providers>
      </body>
    </html>
  );
}
