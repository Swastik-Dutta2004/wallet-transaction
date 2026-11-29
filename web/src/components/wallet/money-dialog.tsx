"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface MoneyDialogProps {
  open: boolean;
  title: string;
  description: string;
  actionLabel?: string;
  onClose: () => void;
  onContinue: (amount: string) => void;
}

export function MoneyDialog({
  open,
  title,
  description,
  actionLabel = "Continue",
  onClose,
  onContinue,
}: MoneyDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [amount, setAmount] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function closeDialog() {
    setAmount("");
    onClose();
  }

  function handleContinue() {
    onContinue(amount);
    setAmount("");
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="money-dialog-title"
      aria-describedby="money-dialog-description"
      onCancel={(event) => {
        event.preventDefault();
        closeDialog();
      }}
      onClose={closeDialog}
      onClick={(event) => {
        if (event.target === dialogRef.current) closeDialog();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border bg-popover p-0 text-popover-foreground shadow-xl ring-1 ring-foreground/10 backdrop:bg-foreground/30"
    >
      <form
        className="p-6"
        onSubmit={(event) => {
          event.preventDefault();
          handleContinue();
        }}
      >
        <h2 id="money-dialog-title" className="font-heading text-lg font-semibold">
          {title}
        </h2>
        <p
          id="money-dialog-description"
          className="mt-1 text-sm text-muted-foreground"
        >
          {description}
        </p>

        <div className="mt-5">
          <Label htmlFor="money-dialog-amount">Amount in INR</Label>
          <div className="relative mt-2">
            <span
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground"
              aria-hidden="true"
            >
              ₹
            </span>
            <Input
              id="money-dialog-amount"
              autoFocus
              inputMode="decimal"
              placeholder="0.00"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="pl-7 tabular-nums"
            />
          </div>
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          Preview only. No money will move and no request will be sent.
        </p>

        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={closeDialog}>
            Cancel
          </Button>
          <Button type="submit" disabled={!amount.trim()}>
            {actionLabel}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
