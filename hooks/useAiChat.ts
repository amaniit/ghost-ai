"use client";

import {
  useCreateFeed,
  useCreateFeedMessage,
  useFeedMessages,
  useFeeds,
  useSelf,
} from "@liveblocks/react";
import { useCallback, useMemo, useState } from "react";

import {
  AI_CHAT_FEED_ID,
  CHAT_MESSAGE_MAX_LENGTH,
  parseChatMessage,
  type ChatMessagePayload,
} from "@/types/tasks";

export interface AiChatMessage extends ChatMessagePayload {
  id: string;
}

/**
 * Room chat backed by the Liveblocks `ai-chat` feed. Messages are validated
 * before they are returned, and shown oldest first.
 */
export function useAiChat() {
  const { messages: feedMessages } = useFeedMessages(AI_CHAT_FEED_ID);
  const { feeds } = useFeeds();
  const createFeed = useCreateFeed();
  const createFeedMessage = useCreateFeedMessage();
  const selfName = useSelf((me) => me.info?.name);
  const selfId = useSelf((me) => me.id);

  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messages = useMemo(() => {
    const valid: { message: AiChatMessage; createdAt: number }[] = [];
    for (const message of feedMessages ?? []) {
      const payload = parseChatMessage(message.data);
      if (!payload) continue;
      valid.push({
        message: { ...payload, id: message.id },
        createdAt: message.createdAt,
      });
    }
    return valid
      .sort(
        (a, b) =>
          a.message.timestamp - b.message.timestamp ||
          a.createdAt - b.createdAt,
      )
      .map(({ message }) => message);
  }, [feedMessages]);

  const post = useCallback(
    async (text: string, role: "user" | "assistant"): Promise<boolean> => {
      const content = text.trim().slice(0, CHAT_MESSAGE_MAX_LENGTH);
      if (!content) return false;
      try {
        const feedExists = feeds?.some((feed) => feed.feedId === AI_CHAT_FEED_ID);
        if (!feedExists) {
          // Another client may create it first; sending below decides success.
          await createFeed(AI_CHAT_FEED_ID).catch(() => undefined);
        }
        await createFeedMessage(
          AI_CHAT_FEED_ID,
          role === "assistant"
            ? { sender: "Ghost AI", role, content, timestamp: Date.now() }
            : {
                sender: selfName?.trim() || "Collaborator",
                ...(selfId ? { senderId: selfId } : {}),
                role,
                content,
                timestamp: Date.now(),
              },
        );
        return true;
      } catch {
        return false;
      }
    },
    [feeds, createFeed, createFeedMessage, selfName, selfId],
  );

  const send = useCallback(
    async (text: string): Promise<boolean> => {
      if (!text.trim() || isSending) return false;
      setIsSending(true);
      setError(null);
      try {
        const ok = await post(text, "user");
        if (!ok) setError("Message not sent. Try again.");
        return ok;
      } finally {
        setIsSending(false);
      }
    },
    [post, isSending],
  );

  return {
    messages,
    selfId,
    isSending,
    error,
    clearError: () => setError(null),
    send,
    /** Posts a message as Ghost AI (used for run results and errors). */
    postAssistant: (text: string) => post(text, "assistant"),
  };
}
