import { Liveblocks } from "@liveblocks/node";

let client: Liveblocks | undefined;

export function getLiveblocks() {
  if (client) return client;

  const secret = process.env.LIVEBLOCKS_SECRET_KEY;
  if (!secret) throw new Error("LIVEBLOCKS_SECRET_KEY is required");

  client = new Liveblocks({ secret });
  return client;
}

const cursorColors = [
  "var(--accent-primary)",
  "var(--accent-ai-text)",
  "var(--state-success)",
  "var(--state-warning)",
  "var(--state-error)",
];

export function getCursorColor(userId: string): string {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = (hash * 31 + userId.charCodeAt(i)) >>> 0;
  }
  return cursorColors[hash % cursorColors.length];
}
