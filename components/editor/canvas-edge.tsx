"use client";

import { BaseEdge, getSmoothStepPath, type EdgeProps } from "@xyflow/react";

import { DEFAULT_EDGE_COLOR, type CanvasEdge } from "@/types/canvas";

/** Thin smooth-step edge with an arrow marker (see ui-context.md, Edge Style). */
export function CanvasEdgeView({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  selected,
}: EdgeProps<CanvasEdge>) {
  const [path] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 8,
  });

  return (
    <BaseEdge
      id={id}
      path={path}
      markerEnd={markerEnd}
      style={{
        stroke: selected ? "var(--accent-primary)" : DEFAULT_EDGE_COLOR,
        strokeWidth: selected ? 2 : 1.25,
      }}
    />
  );
}
