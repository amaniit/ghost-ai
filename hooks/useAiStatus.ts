"use client";

import { useFeedMessages, useOthers, useSelf } from "@liveblocks/react";

import { AI_STATUS_FEED_ID, parseAiStatusPayload } from "@/types/tasks";

/**
 * Shared AI activity state, derived from Liveblocks presence (`thinking`) and
 * the latest valid message in `ai-status-feed`.
 */
export function useAiStatus() {
  const selfThinking = useSelf((me) => me.presence.thinking);
  const othersThinking = useOthers((others) =>
    others.some((other) => other.presence.thinking),
  );
  const { messages } = useFeedMessages(AI_STATUS_FEED_ID);

  let latest: { createdAt: number; text: string } | null = null;
  for (const message of messages ?? []) {
    const payload = parseAiStatusPayload(message.data);
    if (!payload?.text) continue;
    if (!latest || message.createdAt >= latest.createdAt) {
      latest = { createdAt: message.createdAt, text: payload.text };
    }
  }

  return {
    isThinking: Boolean(selfThinking) || othersThinking,
    statusText: latest?.text ?? null,
  };
}
