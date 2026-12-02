import type { Metadata } from "next";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  CreditCard,
  FileCheck2,
  LockKeyhole,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
  Wallet,
  Webhook,
} from "lucide-react";
import Link from "next/link";
import DrapeBackground from "@/components/kokonutui/drape-background";
import { Reveal } from "@/components/landing/reveal";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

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

const steps = [
  {
    number: "01",
    title: "Create wallet",
    description: "Sign up and get a wallet workspace tied to your account.",
  },
  {
    number: "02",
    title: "Add money via Razorpay",
    description:
      "Complete checkout securely. The balance updates only after verification.",
  },
  {
    number: "03",
    title: "Track and refund",
    description:
      "Follow transactions in the ledger and request refunds with visible status.",
  },
] as const;

const trustItems = [
  {
    icon: FileCheck2,
    title: "Verified balance updates",
    description:
      "Wallet balance changes only after payment verification, never on client-side assumptions.",
  },
  {
    icon: Webhook,
    title: "Signed webhook verification",
    description:
      "Payment events are validated before they affect wallet or transaction state.",
  },
  {
    icon: ShieldCheck,
    title: "Duplicate-safe payments",
    description:
      "Idempotent handling helps prevent duplicate credits for the same payment event.",
  },
  {
    icon: LockKeyhole,
    title: "Encrypted sessions & JWT auth",
    description:
      "Authenticated requests use bearer tokens and protected routes keep wallet data scoped.",
  },
] as const;

const refundTimeline = [
  {
    title: "Submitted",
    description: "Refund request is created against a completed payment.",
    status: "done",
  },
  {
    title: "Processing",
    description: "The request is being handled and reconciled with payment state.",
    status: "active",
  },
  {
    title: "Processed",
    description: "Refund is confirmed by backend state before success is shown.",
    status: "pending",
  },
] as const;

const previewTransactions = [
  { label: "Added via Razorpay", amount: "+₹2,000.00", status: "Completed" },
  { label: "Coffee shop", amount: "-₹240.00", status: "Completed" },
  { label: "Refund requested", amount: "+₹500.00", status: "Processing" },
] as const;

const faqs = [
  {
    question: "How long do refunds take?",
    answer:
      "Refund timing depends on the payment provider and bank processing. The wallet shows backend-confirmed refund status, so you only see it as processed when the backend confirms it.",
  },
  {
    question: "Is my money safe?",
    answer:
      "The app is designed around verified payment state. Balance updates happen after verification, webhook events are validated, and sensitive payment secrets stay on the backend.",
  },
  {
    question: "What happens if a payment fails?",
    answer:
      "A failed or unverified payment does not credit the wallet balance. You can review the payment status in your history and retry when needed.",
  },
] as const;

function StatusPill({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Completed:
      "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 ring-emerald-500/20",
    Processing:
      "bg-amber-500/12 text-amber-700 dark:text-amber-300 ring-amber-500/20",
    Refunded:
      "bg-sky-500/12 text-sky-700 dark:text-sky-300 ring-sky-500/20",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset",
        styles[status] ?? "bg-muted text-muted-foreground ring-border",
      )}
    >
      {status}
    </span>
  );
}

export default function LandingPage() {
  return (
    <main className="bg-background">
      <div className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6 sm:px-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-lg focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Wallet className="size-4" aria-hidden="true" />
            </span>
            <span className="font-heading text-base font-semibold tracking-tight">
              Wallet
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="rounded-lg px-2 py-1.5 text-sm font-medium text-foreground/75 transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className={buttonVariants({ size: "sm", className: "hidden sm:inline-flex" })}
            >
              Create wallet
            </Link>
          </div>
        </div>
      </div>

      <DrapeBackground wind={0.8} pleat={38} className="min-h-[640px] lg:min-h-[760px]">
        <div className="relative z-10 mx-auto grid w-full max-w-6xl gap-10 px-6 py-12 sm:px-10 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:items-center lg:gap-12 lg:py-20">
          <Reveal>
            <div className="max-w-2xl rounded-[1.75rem] border border-white/60 bg-white/72 p-6 shadow-[0_32px_90px_-50px_rgba(14,52,64,0.65)] backdrop-blur-md dark:border-white/10 dark:bg-zinc-950/72 sm:p-9">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground">
                  <span className="size-1.5 rounded-full bg-ring" aria-hidden="true" />
                  Razorpay checkout
                </div>
                <span className="inline-flex items-center rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-700 dark:text-amber-300">
                  Test mode
                </span>
              </div>

              <h1 className="mt-6 font-heading text-[clamp(2.75rem,7vw,5.25rem)] leading-[0.95] font-semibold tracking-[-0.045em] text-balance">
                Keep every rupee in view.
              </h1>

              <p className="mt-6 max-w-xl text-base/7 text-foreground/72 sm:text-lg/8">
                Add money, follow each transaction, and request a refund from one place.
                Balances and payment states come straight from your wallet.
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
          </Reveal>

          <Reveal delay={120} className="lg:justify-self-end">
            <Card className="mx-auto w-full max-w-md overflow-hidden border-white/60 bg-white/78 shadow-[0_32px_90px_-45px_rgba(14,52,64,0.55)] backdrop-blur-md dark:border-white/10 dark:bg-zinc-950/72">
              <CardContent className="p-0">
                <div className="border-b border-border/70 p-5 sm:p-6">
                  <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    Wallet balance
                  </p>
                  <div className="mt-2 flex items-end justify-between gap-4">
                    <div>
                      <p className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
                        ₹12,480.00
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Available to spend
                      </p>
                    </div>
                    <span className="inline-flex items-center rounded-full bg-emerald-500/12 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-500/20 ring-inset dark:text-emerald-300">
                      Active
                    </span>
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <p className="text-sm font-medium">Recent activity</p>
                    <span className="text-xs text-muted-foreground">Live ledger</span>
                  </div>
                  <ul className="space-y-3">
                    {previewTransactions.map((item) => (
                      <li
                        key={item.label}
                        className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/55 px-3 py-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{item.label}</p>
                          <div className="mt-1">
                            <StatusPill status={item.status} />
                          </div>
                        </div>
                        <p
                          className={cn(
                            "shrink-0 text-sm font-semibold tabular-nums",
                            item.amount.startsWith("+")
                              ? "text-emerald-700 dark:text-emerald-300"
                              : "text-foreground",
                          )}
                        >
                          {item.amount}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          </Reveal>
        </div>
      </DrapeBackground>

      <section aria-labelledby="wallet-capabilities" className="bg-card">
        <div className="mx-auto max-w-6xl px-6 py-16 sm:px-10 sm:py-20">
          <Reveal>
            <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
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
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="how-it-works" className="bg-background">
        <div className="mx-auto max-w-6xl px-6 py-16 sm:px-10 sm:py-20">
          <Reveal>
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-ring">How it works</p>
              <h2
                id="how-it-works"
                className="mt-2 font-heading text-2xl font-semibold tracking-tight sm:text-3xl"
              >
                Three steps from setup to refund.
              </h2>
            </div>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {steps.map((step, index) => (
              <Reveal key={step.number} delay={index * 80}>
                <Card className="h-full">
                  <CardContent className="p-6">
                    <p className="font-heading text-sm font-semibold text-ring">
                      {step.number}
                    </p>
                    <h3 className="mt-3 font-heading text-lg font-semibold tracking-tight">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm/6 text-muted-foreground">
                      {step.description}
                    </p>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="trust-security" className="bg-card">
        <div className="mx-auto max-w-6xl px-6 py-16 sm:px-10 sm:py-20">
          <Reveal>
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-ring">Trust & security</p>
              <h2
                id="trust-security"
                className="mt-2 font-heading text-2xl font-semibold tracking-tight sm:text-3xl"
              >
                Built around verified payment state.
              </h2>
              <p className="mt-3 text-sm/6 text-muted-foreground">
                The product surfaces the checks that matter for a payments workflow.
              </p>
            </div>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {trustItems.map(({ icon: Icon, title, description }, index) => (
              <Reveal key={title} delay={index * 70}>
                <Card className="h-full">
                  <CardContent className="p-6">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground ring-1 ring-border/60">
                      <Icon className="size-4" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-heading text-base font-semibold tracking-tight">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm/6 text-muted-foreground">
                      {description}
                    </p>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="refund-timeline" className="bg-background">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 sm:px-10 sm:py-20 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
          <Reveal>
            <div>
              <p className="text-sm font-medium text-ring">Refund visibility</p>
              <h2
                id="refund-timeline"
                className="mt-2 font-heading text-2xl font-semibold tracking-tight sm:text-3xl"
              >
                Know where a refund stands.
              </h2>
              <p className="mt-3 max-w-md text-sm/6 text-muted-foreground">
                Refunds are tracked as state changes, so the UI can reflect what the
                backend has actually confirmed.
              </p>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <Card>
              <CardContent className="p-6 sm:p-7">
                <ol className="space-y-0">
                  {refundTimeline.map((item, index) => {
                    const done = item.status === "done";
                    const active = item.status === "active";
                    return (
                      <li key={item.title} className="relative flex gap-4 pb-8 last:pb-0">
                        {index < refundTimeline.length - 1 ? (
                          <span
                            className="absolute top-8 left-[15px] h-[calc(100%-1rem)] w-px bg-border"
                            aria-hidden="true"
                          />
                        ) : null}
                        <span
                          className={cn(
                            "relative mt-0.5 grid size-8 shrink-0 place-items-center rounded-full ring-1 ring-inset",
                            done &&
                              "bg-emerald-500/12 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300",
                            active &&
                              "bg-amber-500/12 text-amber-700 ring-amber-500/20 dark:text-amber-300",
                            !done &&
                              !active &&
                              "bg-muted text-muted-foreground ring-border",
                          )}
                        >
                          {done ? (
                            <CheckCircle2 className="size-4" aria-hidden="true" />
                          ) : active ? (
                            <Clock3 className="size-4" aria-hidden="true" />
                          ) : (
                            <span className="size-2 rounded-full bg-current" aria-hidden="true" />
                          )}
                        </span>
                        <div className="pt-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-medium">{item.title}</p>
                            <StatusPill
                              status={
                                done ? "Completed" : active ? "Processing" : "Refunded"
                              }
                            />
                          </div>
                          <p className="mt-1 text-sm/6 text-muted-foreground">
                            {item.description}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </CardContent>
            </Card>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="faq" className="bg-card">
        <div className="mx-auto max-w-3xl px-6 py-16 sm:px-10 sm:py-20">
          <Reveal>
            <div className="text-center">
              <p className="text-sm font-medium text-ring">FAQ</p>
              <h2
                id="faq"
                className="mt-2 font-heading text-2xl font-semibold tracking-tight sm:text-3xl"
              >
                Questions, answered plainly.
              </h2>
            </div>
          </Reveal>

          <div className="mt-10 space-y-3">
            {faqs.map((faq, index) => (
              <Reveal key={faq.question} delay={index * 60}>
                <details className="group rounded-2xl border bg-background/70 px-5 py-4 ring-1 ring-transparent transition-colors open:bg-background open:ring-border/60">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                    <span>{faq.question}</span>
                    <span
                      className="grid size-7 shrink-0 place-items-center rounded-full border bg-muted/50 text-muted-foreground transition-transform duration-200 group-open:rotate-45"
                      aria-hidden="true"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 pr-10 text-sm/6 text-muted-foreground">
                    {faq.answer}
                  </p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:px-10 sm:py-16">
          <Reveal>
            <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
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
                    "bg-primary-foreground shadow-none hover:bg-primary-foreground/90",
                })}
                style={{ color: "var(--primary)" }}
              >
                Create wallet
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="border-t bg-background">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-8 sm:px-10 sm:py-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="grid size-8 place-items-center rounded-xl bg-primary text-primary-foreground">
                  <Wallet className="size-4" aria-hidden="true" />
                </span>
                <span className="font-heading font-semibold tracking-tight">Wallet</span>
              </div>
              <p className="mt-2 max-w-xs text-sm/6 text-muted-foreground">
                Wallet payments workspace for verified balances, transactions, and refunds.
              </p>
            </div>

            <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link href="/login" className="text-muted-foreground hover:text-foreground">
                Sign in
              </Link>
              <Link href="/register" className="text-muted-foreground hover:text-foreground">
                Create wallet
              </Link>
              <a
                href="https://github.com/Swastik-Dutta2004/wallet-transaction"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground"
              >
                GitHub
              </a>
              <a
                href="mailto:hello@wallet.local"
                className="text-muted-foreground hover:text-foreground"
              >
                Contact
              </a>
            </nav>
          </div>

          <div className="flex flex-col gap-2 border-t pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>Built with Next.js, Razorpay</p>
            <p>© {new Date().getFullYear()} Wallet</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
