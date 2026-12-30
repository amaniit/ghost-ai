"use client";

import { useRoom } from "@liveblocks/react";
import { useRealtimeRun } from "@trigger.dev/react-hooks";
import { useCallback, useEffect, useRef, useState } from "react";

import type { AiChatMessage } from "@/hooks/useAiChat";
import { SPEC_MAX_CHAT_MESSAGES } from "@/types/tasks";

interface ActiveRun {
  runId: string;
  token: string;
}

const START_ERROR = "Could not start spec generation. Please try again.";
const FAILED_ERROR = "Spec generation failed. Please try again.";
const LOST_ERROR = "Lost connection to the spec run. Check the list in a moment.";

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => null)) as
    | (T & { error?: string })
    | null;
  if (!response.ok || !data) throw new Error(data?.error ?? START_ERROR);
  return data;
}

/**
 * Starts a spec run through `POST /api/ai/spec` and follows it with
 * `useRealtimeRun`. The server reads the canvas from the room, so only the
 * room ID and chat history are sent. State is derived from the run itself,
 * so there is nothing to reset when it ends.
 */
export function useSpecRun(
  messages: AiChatMessage[],
  onSucceeded: (specId: string | null) => void,
) {
  const room = useRoom();
  const [activeRun, setActiveRun] = useState<ActiveRun | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);
  const reportedRef = useRef<string | null>(null);
  const onSucceededRef = useRef(onSucceeded);

  useEffect(() => {
    onSucceededRef.current = onSucceeded;
  });

  const { run, error: streamError } = useRealtimeRun(activeRun?.runId, {
    accessToken: activeRun?.token,
    enabled: Boolean(activeRun),
    skipColumns: ["payload", "output"],
  });

  const metadata = run?.metadata as
    | { message?: unknown; specId?: unknown }
    | undefined;
  const message =
    typeof metadata?.message === "string" ? metadata.message : null;
  const specId = typeof metadata?.specId === "string" ? metadata.specId : null;

  const succeeded = Boolean(run?.isCompleted && run.isSuccess);
  const failed = Boolean(run?.isCompleted && !run.isSuccess);
  const runId = activeRun?.runId ?? null;

  useEffect(() => {
    if (!runId || !succeeded || reportedRef.current === runId) return;
    reportedRef.current = runId;
    onSucceededRef.current(specId);
  }, [runId, succeeded, specId]);

  const start = useCallback(async () => {
    setIsStarting(true);
    setStartError(null);
    try {
      const chatHistory = messages.slice(-SPEC_MAX_CHAT_MESSAGES).map((m) => ({
        role: m.role,
        content: m.content,
        sender: m.sender,
      }));
      // The room ID is the project ID.
      const { runId: newRunId } = await postJson<{ runId: string }>(
        "/api/ai/spec",
        { roomId: room.id, chatHistory },
      );
      const { token } = await postJson<{ token: string }>(
        "/api/ai/spec/token",
        { runId: newRunId },
      );
      setActiveRun({ runId: newRunId, token });
    } catch (caught) {
      setStartError(caught instanceof Error ? caught.message : START_ERROR);
    } finally {
      setIsStarting(false);
    }
  }, [messages, room.id]);

  const isRunning = isStarting || (Boolean(activeRun) && !succeeded && !failed && !streamError);
  const error =
    startError ??
    (failed ? (message ?? FAILED_ERROR) : streamError ? LOST_ERROR : null);

  return {
    start,
    isRunning,
    error,
    progress: isRunning ? (message ?? "Starting…") : null,
  };
}
