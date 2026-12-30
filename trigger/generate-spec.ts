import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { mutateFlow } from "@liveblocks/react-flow/node";
import { AbortTaskRunError, logger, metadata, schemaTask } from "@trigger.dev/sdk";
import { generateText } from "ai";

import { getLiveblocks } from "../lib/liveblocks";
import { saveProjectSpec } from "../lib/spec-storage";
import type { CanvasEdge, CanvasFlowNode } from "../types/canvas";
import { generateSpecPayloadSchema } from "../types/tasks";

// Models get retired; override with AI_MODEL_ID instead of editing code.
const MODEL_ID = process.env.AI_MODEL_ID?.trim() || "gemini-3.5-flash-lite";
const EMPTY_CANVAS = "The canvas is empty, so there is nothing to specify";

/** Reads the live canvas from the room and keeps only what the spec needs. */
async function readCanvas(roomId: string) {
  let snapshot: { nodes: unknown[]; edges: unknown[] } = { nodes: [], edges: [] };
  await mutateFlow<CanvasFlowNode, CanvasEdge>(
    { client: getLiveblocks(), roomId },
    (flow) => {
      snapshot = {
        nodes: flow.nodes.map((n) => ({
          id: n.id,
          kind: n.type,
          label: (n.data as { label?: string }).label,
          shape: (n.data as { shape?: string }).shape,
          x: Math.round(n.position.x),
          y: Math.round(n.position.y),
        })),
        edges: flow.edges.map((e) => ({
          id: e.id,
          source: e.source,
          target: e.target,
          label: e.data?.label,
        })),
      };
    },
  );
  return snapshot;
}

const SYSTEM_PROMPT = `You are Ghost AI, a senior software architect writing a technical specification.
You receive a system-design canvas (nodes and edges) and the team's chat history about it.
Write a clear Markdown technical spec for the system shown. Base it only on the canvas and chat; mark anything you must assume as "Assumption:" and do not invent components that are not on the canvas.

Use these sections, in order:
# <System name>
## Overview
## Architecture (list each component with its role, then describe how data flows along the edges)
## Components (one subsection per node: responsibility, inputs, outputs, dependencies)
## Data Flow
## Data Storage
## Non-Functional Considerations (scalability, reliability, security)
## Open Questions and Risks

Output plain Markdown only: no code fences around the whole document and no preamble.`;

/** Strips a wrapping ```markdown fence if the model added one. */
function stripFence(text: string) {
  const match = text.trim().match(/^```(?:markdown|md)?\s*\n([\s\S]*?)\n```$/i);
  return (match ? match[1] : text).trim();
}

export const generateSpec = schemaTask({
  id: "generate-spec",
  schema: generateSpecPayloadSchema,
  maxDuration: 300,
  // Generation has no side effects, so the default retry policy applies.
  run: async (payload, { ctx }) => {
    const apiKey =
      process.env.GEMINI_API_KEY ??
      process.env.GOOGLE_GENERATIVE_AI_API_KEY ??
      process.env.GOOGLE_AI_API_KEY;
    if (!apiKey) {
      throw new AbortTaskRunError("Gemini API key is not configured for this environment");
    }
    const google = createGoogleGenerativeAI({ apiKey });
    const { projectId, roomId, chatHistory } = payload;
    const runId = ctx.run.id;

    logger.info("generate-spec started", {
      runId,
      projectId,
      roomId,
      messages: chatHistory.length,
    });
    metadata.set("status", "start").set("message", "Reading the canvas");

    try {
      const { nodes, edges } = await readCanvas(roomId);
      if (nodes.length === 0) throw new AbortTaskRunError(EMPTY_CANVAS);

      metadata.set("status", "processing").set("message", "Writing the technical spec");

      const chat = chatHistory.length
        ? chatHistory.map((m) => `${m.sender ?? m.role}: ${m.content}`).join("\n")
        : "(no chat history)";

      const { text } = await generateText({
        model: google(MODEL_ID),
        system: SYSTEM_PROMPT,
        prompt: `Canvas nodes:\n${JSON.stringify(nodes)}\n\nCanvas edges:\n${JSON.stringify(edges)}\n\nChat history:\n${chat}`,
      });

      const content = stripFence(text);
      if (!content) throw new Error("The model returned an empty spec");

      metadata.set("status", "processing").set("message", "Saving the spec");
      const spec = await saveProjectSpec(projectId, content);

      metadata
        .set("status", "complete")
        .set("message", "Spec generated")
        .set("specId", spec.id);
      logger.info("generate-spec completed", { runId, specId: spec.id, length: content.length });
      return { content, specId: spec.id };
    } catch (error) {
      logger.error("generate-spec failed", { runId, error: String(error) });
      const empty = error instanceof Error && error.message === EMPTY_CANVAS;
      metadata
        .set("status", "error")
        .set(
          "message",
          empty ? "The canvas is empty. Add some shapes first." : "Could not generate the spec",
        );
      throw error;
    }
  },
});
