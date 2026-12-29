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
  { name: "Neutral", fill: "#1F1F1F", text: "#EDEDED" },
  { name: "Blue", fill: "#10233D", text: "#52A8FF" },
  { name: "Purple", fill: "#2E1938", text: "#BF7AF0" },
  { name: "Orange", fill: "#331B00", text: "#FF990A" },
  { name: "Red", fill: "#3C1618", text: "#FF6166" },
  { name: "Pink", fill: "#3A1726", text: "#F75F8F" },
  { name: "Green", fill: "#0F2E18", text: "#62C073" },
  { name: "Teal", fill: "#062822", text: "#0AC7B4" },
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
  /**
   * Multiplier on the automatic label size (which follows the node size).
   * Absent means 1.
   */
  fontScale?: number;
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

export const CANVAS_TEXT_NODE_TYPE = "canvasText";

/** Free-floating text placed by double-clicking the canvas. */
export type CanvasTextData = {
  label: string;
  /** Text color, one of `NODE_COLORS[number]["text"]`. */
  color: string;
  /** Font size in canvas units (px at 100% zoom). */
  fontSize: number;
};

export const DEFAULT_TEXT_COLOR: string = DEFAULT_NODE_COLOR.text;
export const DEFAULT_TEXT_FONT_SIZE = 18;
/** Width a new text node starts with; its height grows with the text. */
export const TEXT_NODE_DEFAULT_WIDTH = 200;
export const TEXT_NODE_MIN_SIZE: ShapeSize = { width: 32, height: 16 };

export type CanvasNode = Node<CanvasNodeData, typeof CANVAS_NODE_TYPE>;
export type CanvasTextNode = Node<CanvasTextData, typeof CANVAS_TEXT_NODE_TYPE>;
/** Every node type that can exist on the canvas. */
export type CanvasFlowNode = CanvasNode | CanvasTextNode;
export type CanvasEdge = Edge<{ label?: string }, typeof CANVAS_EDGE_TYPE>;

/** Persisted canvas snapshot: the nodes and edges stored in Vercel Blob. */
export interface CanvasState {
  nodes: CanvasFlowNode[];
  edges: CanvasEdge[];
}
