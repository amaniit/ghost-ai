import {
  CANVAS_EDGE_TYPE,
  CANVAS_NODE_TYPE,
  CANVAS_TEXT_NODE_TYPE,
  NODE_SHAPES,
  type CanvasEdge,
  type CanvasFlowNode,
  type CanvasState,
} from "@/types/canvas";

type Obj = Record<string, unknown>;

function isObject(value: unknown): value is Obj {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isId(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= 256;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isPositive(value: unknown): value is number {
  return isFiniteNumber(value) && value > 0;
}

/** Optional fields may be missing or `undefined`, never another type. */
function optional(value: unknown, check: (v: unknown) => boolean) {
  return value === undefined || check(value);
}

function isPosition(value: unknown) {
  return isObject(value) && isFiniteNumber(value.x) && isFiniteNumber(value.y);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isShapeData(data: unknown) {
  return (
    isObject(data) &&
    isString(data.label) &&
    isString(data.color) &&
    (NODE_SHAPES as readonly unknown[]).includes(data.shape) &&
    optional(data.fontScale, isPositive)
  );
}

function isTextData(data: unknown) {
  return (
    isObject(data) &&
    isString(data.label) &&
    isString(data.color) &&
    isPositive(data.fontSize)
  );
}

export function isCanvasNode(value: unknown): value is CanvasFlowNode {
  if (!isObject(value) || !isId(value.id) || !isPosition(value.position)) {
    return false;
  }
  if (
    !optional(value.width, isPositive) ||
    !optional(value.height, isPositive)
  ) {
    return false;
  }
  if (value.type === CANVAS_NODE_TYPE) return isShapeData(value.data);
  if (value.type === CANVAS_TEXT_NODE_TYPE) return isTextData(value.data);
  return false;
}

export function isCanvasEdge(value: unknown): value is CanvasEdge {
  if (
    !isObject(value) ||
    !isId(value.id) ||
    value.type !== CANVAS_EDGE_TYPE ||
    !isId(value.source) ||
    !isId(value.target)
  ) {
    return false;
  }
  const handle = (v: unknown) => v === null || isString(v);
  return (
    optional(value.sourceHandle, handle) &&
    optional(value.targetHandle, handle) &&
    optional(value.markerEnd, isObject) &&
    optional(
      value.data,
      (data) => isObject(data) && optional(data.label, isString),
    )
  );
}

/** Returns a typed snapshot, or `null` if any node or edge is malformed. */
export function parseCanvasState(body: unknown): CanvasState | null {
  if (!isObject(body)) return null;
  const { nodes, edges } = body;
  if (!Array.isArray(nodes) || !Array.isArray(edges)) return null;
  if (!nodes.every(isCanvasNode) || !edges.every(isCanvasEdge)) return null;
  const ids = new Set(nodes.map((node) => node.id));
  if (ids.size !== nodes.length) return null;
  if (new Set(edges.map((edge) => edge.id)).size !== edges.length) return null;
  return { nodes, edges };
}
