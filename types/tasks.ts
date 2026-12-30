import { z } from "zod";

/** Liveblocks feed that carries shared AI activity status for a room. */
export const AI_STATUS_FEED_ID = "ai-status-feed";

/**
 * Payload of a message in `ai-status-feed`. Only `text` is read by the UI;
 * other fields (run ID, stage, timestamps) are allowed so the feed can serve
 * design and spec generation alike.
 */
export const aiStatusPayloadSchema = z.looseObject({
  text: z.string().optional(),
});

export type AiStatusPayload = z.infer<typeof aiStatusPayloadSchema>;

/** Returns the validated payload, or null if the message is malformed. */
export function parseAiStatusPayload(data: unknown): AiStatusPayload | null {
  const result = aiStatusPayloadSchema.safeParse(data);
  return result.success ? result.data : null;
}

/** Liveblocks feed that carries room chat messages. Separate from the status feed. */
export const AI_CHAT_FEED_ID = "ai-chat";

export const CHAT_MESSAGE_MAX_LENGTH = 4000;

/** Payload of a message in `ai-chat`. */
export const chatMessageSchema = z.object({
  sender: z.string().trim().min(1).max(200),
  /** Liveblocks user ID of the sender; lets clients tell their own messages apart. */
  senderId: z.string().max(200).optional(),
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(CHAT_MESSAGE_MAX_LENGTH),
  timestamp: z.number().finite().positive(),
});

export type ChatMessagePayload = z.infer<typeof chatMessageSchema>;

/** Returns the validated chat message, or null if it is malformed. */
export function parseChatMessage(data: unknown): ChatMessagePayload | null {
  const result = chatMessageSchema.safeParse(data);
  return result.success ? result.data : null;
}

/** Limits for spec generation input (shared by the API route and the task). */
export const SPEC_MAX_CHAT_MESSAGES = 100;
export const specChatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().max(CHAT_MESSAGE_MAX_LENGTH),
  sender: z.string().max(200).optional(),
});

/**
 * Body of `POST /api/ai/spec`. The canvas is read from the Liveblocks room by
 * the task (the shared source of truth), and the project is resolved from
 * `roomId`, never from the client.
 */
export const specRequestSchema = z.object({
  roomId: z.string().trim().min(1).max(200),
  chatHistory: z.array(specChatMessageSchema).max(SPEC_MAX_CHAT_MESSAGES).default([]),
});

export type SpecRequest = z.infer<typeof specRequestSchema>;

/** Payload of the `generate-spec` task: the request plus the server-resolved project ID. */
export const generateSpecPayloadSchema = specRequestSchema.extend({
  projectId: z.string().min(1),
});

export type GenerateSpecPayload = z.infer<typeof generateSpecPayloadSchema>;
