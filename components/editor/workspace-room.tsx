"use client";

import { LiveblocksProvider, RoomProvider } from "@liveblocks/react/suspense";
import type { ReactNode } from "react";

interface WorkspaceRoomProps {
  roomId: string;
  children: ReactNode;
}

/**
 * Single Liveblocks connection for the workspace, shared by the canvas and the
 * AI sidebar so presence and feeds come from the same room.
 */
export function WorkspaceRoom({ roomId, children }: WorkspaceRoomProps) {
  return (
    <LiveblocksProvider authEndpoint="/api/liveblocks-auth">
      <RoomProvider
        id={roomId}
        initialPresence={{ cursor: null, thinking: false }}
      >
        {children}
      </RoomProvider>
    </LiveblocksProvider>
  );
}
