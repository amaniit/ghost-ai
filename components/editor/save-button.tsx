"use client";

import { AlertCircle, Check, Loader2, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { SaveStatus } from "@/hooks/useCanvasAutosave";

const LABELS: Record<SaveStatus, string> = {
  idle: "Save",
  saving: "Saving…",
  saved: "Saved",
  error: "Save failed",
};

interface SaveButtonProps {
  status: SaveStatus;
  onSave: () => void;
}

export function SaveButton({ status, onSave }: SaveButtonProps) {
  const Icon =
    status === "saving"
      ? Loader2
      : status === "saved"
        ? Check
        : status === "error"
          ? AlertCircle
          : Save;

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={onSave}
      disabled={status === "saving"}
      aria-label={LABELS[status]}
      aria-live="polite"
      className={status === "error" ? "text-destructive" : undefined}
    >
      <Icon aria-hidden className={status === "saving" ? "animate-spin" : undefined} />
      <span className="hidden sm:inline">{LABELS[status]}</span>
    </Button>
  );
}
