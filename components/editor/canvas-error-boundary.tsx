"use client";

import { AlertTriangle } from "lucide-react";
import { Component, type ReactNode } from "react";

import { Button } from "@/components/ui/button";

interface CanvasErrorBoundaryProps {
  children: ReactNode;
  /** Called when the user retries, e.g. to remount the room provider. */
  onRetry?: () => void;
}

interface CanvasErrorBoundaryState {
  hasError: boolean;
}

/**
 * Catches Liveblocks connection and authorization errors thrown by the
 * suspense hooks, and lets the user remount the room to retry.
 */
export class CanvasErrorBoundary extends Component<
  CanvasErrorBoundaryProps,
  CanvasErrorBoundaryState
> {
  state: CanvasErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): CanvasErrorBoundaryState {
    return { hasError: true };
  }

  private retry = () => {
    this.props.onRetry?.();
    this.setState({ hasError: false });
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div
        role="alert"
        className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center"
      >
        <div className="flex size-12 items-center justify-center rounded-2xl border border-surface-border-subtle bg-elevated text-state-error">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <h2 className="text-base font-medium text-copy-primary">
          Couldn&apos;t connect to the canvas
        </h2>
        <p className="max-w-sm text-sm text-pretty text-copy-secondary">
          The live session failed to start. Check your connection and try again.
        </p>
        <Button variant="outline" size="sm" onClick={this.retry}>
          Try again
        </Button>
      </div>
    );
  }
}
