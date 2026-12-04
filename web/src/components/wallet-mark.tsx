import { cn } from "@/lib/utils";

export default function WalletMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 96 96"
      aria-hidden="true"
      focusable="false"
      className={cn("shrink-0", className)}
    >
      <rect
        x="16"
        y="12"
        width="60"
        height="26"
        rx="9"
        fill="#818CF8"
        transform="rotate(-8 46 25)"
      />
      <rect x="8" y="24" width="80" height="58" rx="16" fill="#4F46E5" />
      <rect x="56" y="42" width="38" height="24" rx="12" fill="#312E81" />
      <circle cx="70" cy="54" r="5" fill="#FFFFFF" />
    </svg>
  );
}
