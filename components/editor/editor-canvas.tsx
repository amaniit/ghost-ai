"use client";

import {
  ClientSideSuspense,
  LiveblocksProvider,
  RoomProvider,
} from "@liveblocks/react/suspense";

import { CanvasErrorBoundary } from "@/components/editor/canvas-error-boundary";
import { FlowCanvas, type FlowCanvasProps } from "@/components/editor/flow-canvas";

interface EditorCanvasProps extends Omit<FlowCanvasProps, "projectId"> {
  roomId: string;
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

export function EditorCanvas({ roomId, ...flowProps }: EditorCanvasProps) {
  return (
    <CanvasErrorBoundary>
      <LiveblocksProvider authEndpoint="/api/liveblocks-auth">
        <RoomProvider
          id={roomId}
          initialPresence={{ cursor: null, thinking: false }}
        >
          <ClientSideSuspense fallback={<CanvasLoading />}>
            <FlowCanvas projectId={roomId} {...flowProps} />
          </ClientSideSuspense>
        </RoomProvider>
      </LiveblocksProvider>
    </CanvasErrorBoundary>
  );
}
