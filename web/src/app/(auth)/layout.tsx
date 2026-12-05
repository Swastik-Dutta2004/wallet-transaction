import Link from "next/link";
import type { ReactNode } from "react";
import WalletMark from "@/components/wallet-mark";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col bg-muted/30">
      <header className="flex items-center justify-between px-6 py-5">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <WalletMark className="size-6" />
          Wallet
        </Link>
        <span className="text-xs text-muted-foreground">Secure API access</span>
      </header>

      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </main>
  );
}
