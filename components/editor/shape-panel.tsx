"use client";

import {
  Circle,
  Cylinder,
  Diamond,
  Hexagon,
  Pill,
  RectangleHorizontal,
  type LucideIcon,
} from "lucide-react";
import type { DragEvent } from "react";

import {
  NODE_SHAPES,
  SHAPE_DEFAULT_SIZES,
  SHAPE_DRAG_MIME,
  type NodeShape,
  type ShapeDragPayload,
} from "@/types/canvas";

const SHAPE_ICONS: Record<NodeShape, LucideIcon> = {
  rectangle: RectangleHorizontal,
  diamond: Diamond,
  circle: Circle,
  pill: Pill,
  cylinder: Cylinder,
  hexagon: Hexagon,
};

function handleDragStart(
  event: DragEvent<HTMLButtonElement>,
  shape: NodeShape,
) {
  const payload: ShapeDragPayload = { shape, ...SHAPE_DEFAULT_SIZES[shape] };
  event.dataTransfer.setData(SHAPE_DRAG_MIME, JSON.stringify(payload));
  event.dataTransfer.effectAllowed = "move";
}

export function ShapePanel() {
  return (
    <div
      role="toolbar"
      aria-label="Shapes"
      className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center"
    >
      <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-surface-border bg-surface/90 p-1.5 shadow-lg backdrop-blur">
        {NODE_SHAPES.map((shape) => {
          const Icon = SHAPE_ICONS[shape];
          return (
            <button
              key={shape}
              type="button"
              draggable
              onDragStart={(event) => handleDragStart(event, shape)}
              aria-label={`Drag ${shape} onto the canvas`}
              title={shape.charAt(0).toUpperCase() + shape.slice(1)}
              className="flex size-10 cursor-grab items-center justify-center rounded-full text-copy-secondary transition-colors hover:bg-accent-dim hover:text-brand focus-visible:outline-2 focus-visible:outline-brand active:cursor-grabbing"
            >
              <Icon className="h-5 w-5" aria-hidden />
            </button>
          );
        })}
      </div>
    </div>
  );
}
