"use client";

import { ClientSideSuspense } from "@liveblocks/react/suspense";

import { CanvasErrorBoundary } from "@/components/editor/canvas-error-boundary";
import { FlowCanvas, type FlowCanvasProps } from "@/components/editor/flow-canvas";

interface EditorCanvasProps extends Omit<FlowCanvasProps, "projectId"> {
  roomId: string;
  onRetry?: () => void;
}

function CanvasLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex h-full items-center justify-center text-sm text-copy-secondary"
    >
      Loading canvas…
    </div>
  );
}

/** Must render inside `WorkspaceRoom`, which owns the Liveblocks room. */
export function EditorCanvas({ roomId, onRetry, ...flowProps }: EditorCanvasProps) {
  return (
    <CanvasErrorBoundary onRetry={onRetry}>
      <ClientSideSuspense fallback={<CanvasLoading />}>
        <FlowCanvas projectId={roomId} {...flowProps} />
      </ClientSideSuspense>
    </CanvasErrorBoundary>
  );
}
