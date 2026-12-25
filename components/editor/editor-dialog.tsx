"use client";

import type { ReactNode } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface EditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** Dialog body content, rendered between the header and footer. */
  children?: ReactNode;
  /** Footer action buttons (e.g. Cancel / Confirm). Footer is omitted when absent. */
  footer?: ReactNode;
  className?: string;
}

/**
 * Shared dialog shell for the editor. Wraps the shadcn Dialog with project
 * tokens and supports a title, description, body, and footer actions.
 * Feature dialogs compose this rather than styling Dialog directly.
 */
export function EditorDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  className,
}: EditorDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl border border-surface-border bg-elevated p-6 text-copy-primary ring-0 backdrop-blur-md sm:max-w-md",
          className,
        )}
      >
        <DialogHeader>
          <DialogTitle className="text-base text-copy-primary">
            {title}
          </DialogTitle>
          {description ? (
            <DialogDescription className="text-copy-muted">
              {description}
            </DialogDescription>
          ) : null}
        </DialogHeader>
        {children}
        {footer ? (
          <DialogFooter className="-mx-6 -mb-6 rounded-b-3xl border-surface-border bg-surface px-6 py-4">
            {footer}
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
