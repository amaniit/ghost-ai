import { NODE_SHAPES, type ShapeDragPayload } from "@/types/canvas";

/** Parse and validate the drag payload; it comes from `dataTransfer`, so it is untrusted. */
export function parseShapePayload(raw: string): ShapeDragPayload | null {
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;
    const { shape, width, height } = value as Record<string, unknown>;
    if (
      typeof shape !== "string" ||
      !(NODE_SHAPES as readonly string[]).includes(shape) ||
      typeof width !== "number" ||
      typeof height !== "number" ||
      !Number.isFinite(width) ||
      !Number.isFinite(height) ||
      width <= 0 ||
      height <= 0
    ) {
      return null;
    }
    return { shape: shape as ShapeDragPayload["shape"], width, height };
  } catch {
    return null;
  }
}
