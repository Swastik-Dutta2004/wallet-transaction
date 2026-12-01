import type { Metadata } from "next";
import { CreditCard, ReceiptText, RotateCcw, Wallet } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import DrapeBackground from "@/components/kokonutui/drape-background";

export const metadata: Metadata = {
  title: "Wallet — Keep every rupee in view",
  description:
    "Add money, follow each transaction, and request refunds from one wallet workspace.",
};

const capabilities = [
  {
    icon: CreditCard,
    title: "Add money",
    description:
      "Fund your wallet through Razorpay. Your balance changes only after the payment is verified.",
  },
  {
    icon: ReceiptText,
    title: "Follow the ledger",
    description:
      "See deposits and movement in one history, with the status of every entry kept up to date.",
  },
  {
    icon: RotateCcw,
    title: "Request a refund",
    description:
      "Start a refund against a completed payment and watch it move from submitted to processed.",
  },
] as const;

export default function LandingPage() {
  return (
    <main>
      <DrapeBackground
        wind={0.8}
        pleat={38}
        className="min-h-[620px] lg:min-h-[760px]"
      >
        <div className="relative z-10 w-full max-w-6xl px-6 py-8 sm:px-10">
          <header className="flex items-center justify-between gap-4">
            <Link href="/" className="inline-flex items-center gap-2.5 rounded-lg focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
              <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                <Wallet className="size-4" aria-hidden="true" />
              </span>
              <span className="font-heading text-base font-semibold tracking-tight">
                Wallet
              </span>
            </Link>

            <Link
              href="/login"
              className="rounded-lg text-sm font-medium text-foreground/75 transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              Sign in
            </Link>
          </header>

          <div className="mt-16 max-w-2xl rounded-[1.75rem] border border-white/60 bg-white/70 p-6 shadow-[0_32px_90px_-50px_rgba(14,52,64,0.65)] backdrop-blur-md dark:border-white/10 dark:bg-zinc-950/70 sm:mt-24 sm:p-9">
            <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="size-1.5 rounded-full bg-ring" aria-hidden="true" />
              Razorpay checkout
            </div>

            <h1 className="mt-6 font-heading text-[clamp(2.75rem,7vw,5.25rem)] leading-[0.95] font-semibold tracking-[-0.045em] text-balance">
              Keep every rupee in view.
            </h1>

            <p className="mt-6 max-w-xl text-base/7 text-foreground/70 sm:text-lg/8">
              Add money, follow each transaction, and request a refund from one
              place. Balances and payment states come straight from your wallet.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/register" className={buttonVariants({ size: "lg" })}>
                Create wallet
              </Link>
              <Link
                href="/login"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "bg-background/80 backdrop-blur-sm",
                })}
              >
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </DrapeBackground>

      <section aria-labelledby="wallet-capabilities" className="bg-card">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 sm:px-10 sm:py-20 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          <div>
            <h2
              id="wallet-capabilities"
              className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              A ledger you can actually read.
            </h2>
            <p className="mt-3 max-w-sm text-sm/6 text-muted-foreground">
              Every action has an amount, a status, and a place in your history.
            </p>
          </div>

          <ul className="divide-y border-y">
            {capabilities.map(({ icon: Icon, title, description }) => (
              <li
                key={title}
                className="grid gap-2 py-5 sm:grid-cols-[10rem_1fr] sm:gap-6"
              >
                <div className="flex items-center gap-2.5 text-sm font-medium">
                  <Icon className="size-4 text-ring" aria-hidden="true" />
                  {title}
                </div>
                <p className="max-w-xl text-sm/6 text-muted-foreground">
                  {description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-6xl flex-col gap-7 px-6 py-14 sm:px-10 sm:py-16 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              Start with a balance you trust.
            </h2>
            <p className="mt-2 max-w-md text-sm/6 text-primary-foreground/75">
              Create a wallet now and add money whenever you need it.
            </p>
          </div>
          <Link
            href="/register"
            className={buttonVariants({
              size: "lg",
              className:
                "bg-primary-foreground text-primary shadow-none hover:bg-primary-foreground/90 hover:shadow-none",
            })}
          >
            Create wallet
          </Link>
        </div>
      </section>

      <footer className="bg-background py-6 text-center text-xs text-muted-foreground">
        Wallet payments workspace
      </footer>
    </main>
  );
}
