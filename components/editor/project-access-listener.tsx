"use client";

import { useAuth } from "@clerk/nextjs";
import {
  LiveblocksProvider,
  RoomProvider,
  useEventListener,
} from "@liveblocks/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";

import { getInboxRoomId } from "@/lib/inbox-room";

const VISIBLE_REFRESH_AFTER_MS = 30_000;

/**
 * Keeps project lists current. The server pings the user's private inbox room
 * when access is granted or revoked, and the listener re-runs the server
 * components. It also refreshes when the tab becomes visible again after a
 * while, which covers events missed while offline or disconnected.
 */
function Refresher() {
  const router = useRouter();
  const lastRefresh = useRef(0);

  const refresh = useCallback(
    (minGap: number) => {
      const now = Date.now();
      if (now - lastRefresh.current < minGap) return;
      lastRefresh.current = now;
      router.refresh();
    },
    [router],
  );

  useEffect(() => {
    function onVisible() {
      if (document.visibilityState === "visible") {
        refresh(VISIBLE_REFRESH_AFTER_MS);
      }
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refresh]);

  useEventListener(({ event }) => {
    if (event.type === "projects-changed") refresh(0);
  });

  return null;
}

/** Renders nothing; mounts a read-only connection to the user's inbox room. */
export function ProjectAccessListener() {
  const { userId, isSignedIn } = useAuth();
  if (!isSignedIn || !userId) return null;

  return (
    <LiveblocksProvider authEndpoint="/api/liveblocks-auth">
      <RoomProvider
        id={getInboxRoomId(userId)}
        initialPresence={{ cursor: null, thinking: false }}
      >
        <Refresher />
      </RoomProvider>
    </LiveblocksProvider>
  );
}
