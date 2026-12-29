import type { Edge, Node } from "@xyflow/react";

export const NODE_SHAPES = [
  "rectangle",
  "diamond",
  "circle",
  "pill",
  "cylinder",
  "hexagon",
] as const;

export type NodeShape = (typeof NODE_SHAPES)[number];

/** Dark node fill paired with a contrasting text color (see ui-context.md). */
export const NODE_COLORS = [
  { fill: "#1F1F1F", text: "#EDEDED" },
  { fill: "#10233D", text: "#52A8FF" },
  { fill: "#2E1938", text: "#BF7AF0" },
  { fill: "#331B00", text: "#FF990A" },
  { fill: "#3C1618", text: "#FF6166" },
  { fill: "#3A1726", text: "#F75F8F" },
  { fill: "#0F2E18", text: "#62C073" },
  { fill: "#062822", text: "#0AC7B4" },
] as const;

export type NodeColor = (typeof NODE_COLORS)[number];

export const DEFAULT_NODE_COLOR: NodeColor = NODE_COLORS[0];
export const DEFAULT_NODE_SHAPE: NodeShape = "rectangle";

// A type alias (not an interface) so it satisfies React Flow's
// `Record<string, unknown>` constraint on node data.
export type CanvasNodeData = {
  label: string;
  /** Node fill color, one of `NODE_COLORS[number]["fill"]`. */
  color: string;
  shape: NodeShape;
};

export interface ShapeSize {
  width: number;
  height: number;
}

/** Default node size per shape, in canvas units. */
export const SHAPE_DEFAULT_SIZES: Record<NodeShape, ShapeSize> = {
  rectangle: { width: 160, height: 80 },
  diamond: { width: 140, height: 140 },
  circle: { width: 100, height: 100 },
  pill: { width: 160, height: 64 },
  cylinder: { width: 120, height: 120 },
  hexagon: { width: 140, height: 120 },
};

/** Drag-and-drop payload carried from the shape panel to the canvas. */
export interface ShapeDragPayload {
  shape: NodeShape;
  width: number;
  height: number;
}

/** Custom MIME type that identifies a shape payload on `dataTransfer`. */
export const SHAPE_DRAG_MIME = "application/x-ghost-ai-shape";

export const CANVAS_NODE_TYPE = "canvasNode";
/** Default edge and arrow color (see ui-context.md, Edge Style). */
export const DEFAULT_EDGE_COLOR = "#f8fafc";

export const CANVAS_EDGE_TYPE = "canvasEdge";

export type CanvasNode = Node<CanvasNodeData, typeof CANVAS_NODE_TYPE>;
export type CanvasEdge = Edge<Record<string, unknown>, typeof CANVAS_EDGE_TYPE>;
