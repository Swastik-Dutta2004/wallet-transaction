import type { Metadata } from "next";
import HomeAuthGate from "@/components/landing/home-auth-gate";
import LandingPage from "@/components/landing/landing-page";

export const metadata: Metadata = {
  title: "Wallet — Keep every rupee in view",
  description:
    "Add money, follow each transaction, and request refunds from one wallet workspace.",
};

export default function Home() {
  return (
    <HomeAuthGate>
      <LandingPage />
    </HomeAuthGate>
  );
}
