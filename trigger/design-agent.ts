import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { MarkerType } from "@xyflow/react";
import { mutateFlow } from "@liveblocks/react-flow/node";
import { AbortTaskRunError, logger, metadata, schemaTask } from "@trigger.dev/sdk";
import { generateText, Output } from "ai";
import { z } from "zod";

import { getLiveblocks } from "../lib/liveblocks";
import {
  CANVAS_EDGE_TYPE,
  CANVAS_NODE_TYPE,
  DEFAULT_EDGE_COLOR,
  NODE_COLORS,
  NODE_SHAPES,
  SHAPE_DEFAULT_SIZES,
  type CanvasEdge,
  type CanvasFlowNode,
  type CanvasNode,
  type NodeShape,
} from "../types/canvas";
import { AI_STATUS_FEED_ID } from "../types/tasks";

export const designAgentPayload = z.object({
  prompt: z.string().min(1).max(4000),
  roomId: z.string().min(1),
});

const AI_USER_ID = "ghost-ai";
const AI_USER_INFO = { name: "Ghost AI", avatar: "", color: "#8b82ff" };
const STATUS_FEED_ID = AI_STATUS_FEED_ID;
const PRESENCE_TTL_SECONDS = 60;
const MAX_ACTIONS = 60;
const GRID = 20;
const MIN_SIZE = 60;
const MAX_SIZE = 400;
const MODEL_ID = "gemini-3.5-flash-lite";

const COLOR_NAMES = NODE_COLORS.map((c) => c.name) as [string, ...string[]];
const HANDLES = ["top", "right", "bottom", "left"] as const;

/** Flat action shape: Gemini handles this more reliably than a deep union. */
const actionSchema = z.object({
  type: z.enum([
    "add_node",
    "move_node",
    "resize_node",
    "update_node",
    "delete_node",
    "add_edge",
    "delete_edge",
  ]),
  id: z.string().optional().describe("Node id (add/move/resize/update/delete) or edge id (delete_edge)"),
  label: z.string().optional().describe("Node label (add_node, update_node) or edge label (add_edge)"),
  shape: z.enum(NODE_SHAPES).optional(),
  color: z.enum(COLOR_NAMES).optional().describe("Palette color name"),
  x: z.number().optional().describe("Node CENTER x in canvas units"),
  y: z.number().optional().describe("Node CENTER y in canvas units"),
  width: z.number().optional(),
  height: z.number().optional(),
  source: z.string().optional().describe("add_edge: source node id"),
  target: z.string().optional().describe("add_edge: target node id"),
  sourceHandle: z.enum(HANDLES).optional(),
  targetHandle: z.enum(HANDLES).optional(),
});

const planSchema = z.object({
  summary: z.string().describe("One short sentence describing what was designed"),
  actions: z.array(actionSchema),
});

type Action = z.infer<typeof actionSchema>;

const SYSTEM_PROMPT = `You are Ghost AI, a software architect who edits a shared system-design canvas.
Turn the user's request into an ordered list of canvas actions. Extend the existing canvas when it has content; do not recreate nodes that already exist.

Actions: add_node, move_node, resize_node, update_node, delete_node, add_edge, delete_edge.
- add_node: unique id (short kebab-case), label, shape, color, x, y (node CENTER). Width/height optional.
- move_node: id, x, y (center). resize_node: id, width, height. update_node: id plus label and/or color and/or shape.
- delete_node: id (its edges are removed automatically). add_edge: source, target ids, optional label, handles. delete_edge: id.
- Always add nodes before edges that use them. Only reference ids that exist on the canvas or that you add.

Allowed shapes: ${NODE_SHAPES.join(", ")}. Use: rectangle = generic component, pill = service/process, cylinder = database/storage, diamond = decision/gateway, circle = event/endpoint/user, hexagon = queue/broker/external system.
Allowed colors (use names only): ${COLOR_NAMES.join(", ")}. Use Neutral by default and color to group related tiers (e.g. Blue for services, Green for data stores, Orange for messaging, Purple for AI/ML, Teal for clients, Red for security).

Layout rules:
- Flow left to right (or top to bottom for layered stacks). Keep nodes in aligned rows/columns on a 20-unit grid.
- Leave at least 80 units of free space between node edges. Never overlap nodes, including existing ones; place new nodes clear of existing ones.
- Keep the diagram compact, roughly starting near x=0,y=0 on an empty canvas.
- Labels are short (1-4 words). Edge labels, when used, are short verbs or protocols.
- Use sourceHandle "right" and targetHandle "left" for left-to-right edges, "bottom" to "top" for downward edges.
- At most ${MAX_ACTIONS} actions. Do not invent unrelated components.`;

const snap = (n: number) => Math.round(n / GRID) * GRID;
const clampSize = (n: number) => Math.min(MAX_SIZE, Math.max(MIN_SIZE, Math.round(n)));
const colorFill = (name?: string) =>
  NODE_COLORS.find((c) => c.name === name)?.fill ?? NODE_COLORS[0].fill;

type Room = ReturnType<typeof getLiveblocks>;

async function setAiPresence(
  client: Room,
  roomId: string,
  data: { cursor: { x: number; y: number } | null; thinking: boolean },
  ttl = PRESENCE_TTL_SECONDS,
) {
  try {
    await client.setPresence(roomId, {
      userId: AI_USER_ID,
      data,
      userInfo: AI_USER_INFO,
      ttl,
    });
  } catch (error) {
    // Presence is cosmetic: never fail the design because of it.
    logger.warn("Failed to update AI presence", { error: String(error) });
  }
}

async function postStatus(
  client: Room,
  roomId: string,
  runId: string,
  stage: "start" | "processing" | "complete" | "error",
  text: string,
) {
  metadata.set("status", stage).set("message", text);
  try {
    await client.createFeedMessage({
      roomId,
      feedId: STATUS_FEED_ID,
      data: { runId, stage, text, at: Date.now() },
    });
  } catch (error) {
    logger.warn("Failed to publish AI status", { error: String(error) });
  }
}

async function ensureStatusFeed(client: Room, roomId: string) {
  try {
    await client.getFeed({ roomId, feedId: STATUS_FEED_ID });
  } catch {
    try {
      await client.createFeed({ roomId, feedId: STATUS_FEED_ID });
    } catch (error) {
      logger.warn("Failed to create status feed", { error: String(error) });
    }
  }
}

function edgeMarker() {
  return {
    type: MarkerType.ArrowClosed,
    color: DEFAULT_EDGE_COLOR,
    width: 16,
    height: 16,
  };
}

/** Describes an action for the status feed, or null if it is not applicable. */
async function applyAction(
  client: Room,
  roomId: string,
  action: Action,
  runId: string,
  idMap: Map<string, string>,
): Promise<string | null> {
  let result: string | null = null;
  let cursor: { x: number; y: number } | null = null;

  await mutateFlow<CanvasFlowNode, CanvasEdge>({ client, roomId }, (flow) => {
    const shapeNode = (id?: string): CanvasNode | undefined => {
      const found = id ? flow.getNode(id) : undefined;
      return found && found.type === CANVAS_NODE_TYPE ? (found as CanvasNode) : undefined;
    };
    const size = (n: CanvasFlowNode) => ({
      width: n.width ?? n.measured?.width ?? 160,
      height: n.height ?? n.measured?.height ?? 80,
    });

    switch (action.type) {
      case "add_node": {
        if (!action.label || action.x === undefined || action.y === undefined) return;
        const shape: NodeShape = action.shape ?? "rectangle";
        const base = SHAPE_DEFAULT_SIZES[shape];
        const width = action.width ? clampSize(action.width) : base.width;
        const height = action.height ? clampSize(action.height) : base.height;
        let id = `ai-${(action.id ?? action.label).toLowerCase().replace(/[^a-z0-9]+/g, "-")}`.slice(0, 60);
        if (flow.getNode(id)) id = `${id}-${runId.slice(-6)}`;
        if (flow.getNode(id)) return;
        // Enforce spacing in code: nudge right, then down, until clear of every node.
        const gap = 40;
        const overlaps = (x: number, y: number) =>
          flow.nodes.some((n) => {
            const s = size(n);
            return (
              x - width / 2 < n.position.x + s.width + gap &&
              x + width / 2 > n.position.x - gap &&
              y - height / 2 < n.position.y + s.height + gap &&
              y + height / 2 > n.position.y - gap
            );
          });
        let cx = snap(action.x);
        let cy = snap(action.y);
        for (let i = 0; i < 200 && overlaps(cx, cy); i++) {
          cx += GRID * 2;
          if (i % 25 === 24) {
            cx = snap(action.x);
            cy += GRID * 4;
          }
        }
        flow.addNode({
          id,
          type: CANVAS_NODE_TYPE,
          position: { x: cx - width / 2, y: cy - height / 2 },
          width,
          height,
          data: {
            label: action.label.slice(0, 80),
            shape,
            color: colorFill(action.color),
            fontScale: 1.5,
          },
        });
        // Let later actions in this plan reference the id the model chose.
        idMap.set(action.id ?? action.label, id);
        cursor = { x: cx, y: cy };
        result = `Added ${action.label}`;
        return;
      }
      case "move_node": {
        const id = resolve(action.id);
        const node = id ? flow.getNode(id) : undefined;
        if (!node || action.x === undefined || action.y === undefined) return;
        const { width, height } = size(node);
        const cx = snap(action.x);
        const cy = snap(action.y);
        flow.updateNode(node.id, { position: { x: cx - width / 2, y: cy - height / 2 } });
        cursor = { x: cx, y: cy };
        result = `Moved ${labelOf(node)}`;
        return;
      }
      case "resize_node": {
        const node = shapeNode(resolve(action.id));
        if (!node || !action.width || !action.height) return;
        const old = size(node);
        const width = clampSize(action.width);
        const height = clampSize(action.height);
        // Keep the node centered while it changes size.
        flow.updateNode(node.id, {
          width,
          height,
          position: {
            x: node.position.x + (old.width - width) / 2,
            y: node.position.y + (old.height - height) / 2,
          },
        });
        cursor = { x: node.position.x + old.width / 2, y: node.position.y + old.height / 2 };
        result = `Resized ${labelOf(node)}`;
        return;
      }
      case "update_node": {
        const node = shapeNode(resolve(action.id));
        if (!node) return;
        const patch: Partial<CanvasNode["data"]> = {};
        if (action.label) patch.label = action.label.slice(0, 80);
        if (action.color) patch.color = colorFill(action.color);
        if (action.shape) patch.shape = action.shape;
        if (Object.keys(patch).length === 0) return;
        flow.updateNodeData(node.id, patch);
        const { width, height } = size(node);
        cursor = { x: node.position.x + width / 2, y: node.position.y + height / 2 };
        result = `Updated ${labelOf(node)}`;
        return;
      }
      case "delete_node": {
        const id = resolve(action.id);
        const node = id ? flow.getNode(id) : undefined;
        if (!node) return;
        const { width, height } = size(node);
        cursor = { x: node.position.x + width / 2, y: node.position.y + height / 2 };
        result = `Removed ${labelOf(node)}`;
        // The canvas does not cascade deletes, so drop connected edges too.
        flow.removeEdges(
          flow.edges.filter((e) => e.source === node.id || e.target === node.id).map((e) => e.id),
        );
        flow.removeNode(node.id);
        return;
      }
      case "add_edge": {
        const source = flow.getNode(resolve(action.source) ?? "");
        const target = flow.getNode(resolve(action.target) ?? "");
        if (!source || !target || source.id === target.id) return;
        const id = `${source.id}-${target.id}`;
        if (flow.getEdge(id)) return;
        flow.addEdge({
          id,
          type: CANVAS_EDGE_TYPE,
          source: source.id,
          target: target.id,
          sourceHandle: action.sourceHandle ?? "right",
          targetHandle: action.targetHandle ?? "left",
          markerEnd: edgeMarker(),
          ...(action.label ? { data: { label: action.label.slice(0, 40) } } : {}),
        });
        const { width, height } = size(target);
        cursor = { x: target.position.x + width / 2, y: target.position.y + height / 2 };
        result = `Connected ${labelOf(source)} to ${labelOf(target)}`;
        return;
      }
      case "delete_edge": {
        let edge = action.id ? flow.getEdge(action.id) : undefined;
        if (!edge && action.source && action.target) {
          edge = flow.edges.find(
            (e) =>
              e.source === resolve(action.source) && e.target === resolve(action.target),
          );
        }
        if (!edge) return;
        flow.removeEdge(edge.id);
        result = "Removed a connection";
        return;
      }
    }

    function labelOf(node: CanvasFlowNode) {
      const label = (node.data as { label?: string }).label;
      return label || "node";
    }
  });

  if (cursor) await setAiPresence(client, roomId, { cursor, thinking: true });
  return result;

  function resolve(id?: string) {
    return id ? (idMap.get(id) ?? id) : undefined;
  }
}

export const designAgent = schemaTask({
  id: "design-agent",
  schema: designAgentPayload,
  // A retry would repeat canvas edits, so fail once and report instead.
  retry: { maxAttempts: 1 },
  run: async (payload, { ctx }) => {
    const apiKey =
      process.env.GEMINI_API_KEY ??
      process.env.GOOGLE_GENERATIVE_AI_API_KEY ??
      process.env.GOOGLE_AI_API_KEY;
    if (!apiKey) {
      throw new AbortTaskRunError("Gemini API key is not configured for this environment");
    }
    const google = createGoogleGenerativeAI({ apiKey });
    const client = getLiveblocks();
    const { roomId, prompt } = payload;
    const runId = ctx.run.id;
    // Maps model-chosen ids to the ids actually written.
    const idMap = new Map<string, string>();

    logger.info("design-agent started", { runId, roomId, promptLength: prompt.length });

    try {
      await ensureStatusFeed(client, roomId);
      await setAiPresence(client, roomId, { cursor: null, thinking: true });
      await postStatus(client, roomId, runId, "start", "Ghost AI is reading your request");

      // Read the current canvas so the model extends it instead of overwriting it.
      let snapshot: { nodes: unknown[]; edges: unknown[] } = { nodes: [], edges: [] };
      await mutateFlow<CanvasFlowNode, CanvasEdge>({ client, roomId }, (flow) => {
        snapshot = {
          nodes: flow.nodes.map((n) => ({
            id: n.id,
            type: n.type,
            label: (n.data as { label?: string }).label,
            shape: (n.data as { shape?: string }).shape,
            centerX: Math.round(n.position.x + (n.width ?? 160) / 2),
            centerY: Math.round(n.position.y + (n.height ?? 80) / 2),
            width: n.width,
            height: n.height,
          })),
          edges: flow.edges.map((e) => ({
            id: e.id,
            source: e.source,
            target: e.target,
            label: e.data?.label,
          })),
        };
      });

      await postStatus(
        client,
        roomId,
        runId,
        "processing",
        snapshot.nodes.length
          ? "Designing changes to the existing canvas"
          : "Designing the architecture",
      );

      const { output: plan } = await generateText({
        model: google(MODEL_ID),
        system: SYSTEM_PROMPT,
        output: Output.object({ schema: planSchema }),
        prompt: `Current canvas:\n${JSON.stringify(snapshot)}\n\nUser request:\n${prompt}`,
      });

      const actions = plan.actions.slice(0, MAX_ACTIONS);
      if (actions.length === 0) {
        await postStatus(client, roomId, runId, "complete", "Ghost AI had no changes to make");
        return { applied: 0, summary: plan.summary };
      }

      await postStatus(
        client,
        roomId,
        runId,
        "processing",
        `Applying ${actions.length} change${actions.length === 1 ? "" : "s"} to the canvas`,
      );

      let applied = 0;
      let skipped = 0;
      for (const [index, action] of actions.entries()) {
        try {
          const done = await applyAction(client, roomId, action, runId, idMap);
          if (done) {
            applied += 1;
            metadata.set("progress", { done: index + 1, total: actions.length });
          } else {
            skipped += 1;
          }
        } catch (error) {
          // One bad action must not break the rest of the design.
          skipped += 1;
          logger.warn("design-agent action failed", { action, error: String(error) });
        }
      }

      if (applied === 0) {
        throw new Error("The AI plan could not be applied to the canvas");
      }

      await postStatus(
        client,
        roomId,
        runId,
        "complete",
        `${plan.summary} (${applied} change${applied === 1 ? "" : "s"} applied${skipped ? `, ${skipped} skipped` : ""})`,
      );
      return { applied, skipped, summary: plan.summary };
    } catch (error) {
      logger.error("design-agent failed", { runId, error: String(error) });
      await postStatus(
        client,
        roomId,
        runId,
        "error",
        "Ghost AI could not finish this design. Your canvas is unchanged beyond any steps already shown. Please try again.",
      );
      throw error;
    } finally {
      // Short TTL so the AI avatar and cursor disappear right away.
      await setAiPresence(client, roomId, { cursor: null, thinking: false }, 2);
    }
  },
});
