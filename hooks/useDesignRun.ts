"use client";

import { useRoom } from "@liveblocks/react";
import { useRealtimeRun } from "@trigger.dev/react-hooks";
import { useCallback, useEffect, useRef, useState } from "react";

interface ActiveRun {
  runId: string;
  publicToken: string;
}

const START_ERROR = "Ghost AI could not start. Please try again.";

/**
 * Starts a design run via `POST /api/ai/design` and follows it with
 * `useRealtimeRun`. Canvas changes arrive through Liveblocks, so nothing here
 * touches nodes or edges. Result and error messages go to the `ai-chat` feed
 * through `postAssistant`.
 */
export function useDesignRun(postAssistant: (text: string) => Promise<boolean>) {
  const room = useRoom();
  const [activeRun, setActiveRun] = useState<ActiveRun | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const finishedRef = useRef<string | null>(null);

  const { run, error } = useRealtimeRun(activeRun?.runId, {
    accessToken: activeRun?.publicToken,
    enabled: Boolean(activeRun),
    skipColumns: ["payload", "output"],
  });

  useEffect(() => {
    if (!activeRun || finishedRef.current === activeRun.runId) return;

    let message: string | null = null;
    if (error) {
      message = "Lost connection to the design run. Check the canvas for any changes.";
    } else if (run?.isCompleted) {
      message = run.isSuccess
        ? "I've updated the canvas based on your request."
        : "The design run did not finish. Please try again.";
    }
    if (!message) return;

    finishedRef.current = activeRun.runId;
    void postAssistant(message).finally(() => setActiveRun(null));
  }, [activeRun, error, run?.isCompleted, run?.isSuccess, postAssistant]);

  const start = useCallback(
    async (prompt: string) => {
      setIsStarting(true);
      try {
        // The room ID is the project ID.
        const response = await fetch("/api/ai/design", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt, roomId: room.id, projectId: room.id }),
        });
        const body = (await response.json().catch(() => null)) as {
          runId?: string;
          publicToken?: string;
          error?: string;
        } | null;
        if (!response.ok || !body?.runId) {
          throw new Error(body?.error ?? START_ERROR);
        }

        let publicToken = body.publicToken;
        if (!publicToken) {
          // The start route returns only the run ID; fetch the read-only token.
          const tokenResponse = await fetch("/api/ai/design/token", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ runId: body.runId }),
          });
          const tokenBody = (await tokenResponse.json().catch(() => null)) as {
            token?: string;
          } | null;
          if (!tokenResponse.ok || !tokenBody?.token) throw new Error(START_ERROR);
          publicToken = tokenBody.token;
        }
        setActiveRun({ runId: body.runId, publicToken });
      } catch (caught) {
        const reason = caught instanceof Error ? caught.message : START_ERROR;
        await postAssistant(reason);
      } finally {
        setIsStarting(false);
      }
    },
    [room.id, postAssistant],
  );

  return { start, isRunActive: isStarting || Boolean(activeRun) };
}
