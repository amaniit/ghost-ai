"use client";

import type { ReactNode } from "react";
import { Handle, NodeResizer, Position, type NodeProps } from "@xyflow/react";

import { cn } from "@/lib/utils";
import {
  DEFAULT_NODE_COLOR,
  NODE_COLORS,
  type CanvasNode,
  type NodeShape,
} from "@/types/canvas";

const MIN_SIZE = 40;

/** Handles on all four sides; ConnectionMode.Loose lets each act as source or target. */
const HANDLES = [
  { id: "top", position: Position.Top },
  { id: "right", position: Position.Right },
  { id: "bottom", position: Position.Bottom },
  { id: "left", position: Position.Left },
] as const;

/** Shapes drawn as SVG on a 100x100 box that stretches to the node size. */
const SVG_SHAPES: Partial<Record<NodeShape, ReactNode>> = {
  diamond: (
    <polygon
      points="50,0 100,50 50,100 0,50"
      vectorEffect="non-scaling-stroke"
    />
  ),
  hexagon: (
    <polygon
      points="25,0 75,0 100,50 75,100 25,100 0,50"
      vectorEffect="non-scaling-stroke"
    />
  ),
  cylinder: (
    <>
      <path
        d="M0,12 A50,12 0 0 1 100,12 V88 A50,12 0 0 1 0,88 Z"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d="M0,12 A50,12 0 0 0 100,12"
        fill="none"
        vectorEffect="non-scaling-stroke"
      />
    </>
  ),
};

const CSS_SHAPE_CLASSES: Partial<Record<NodeShape, string>> = {
  rectangle: "rounded-xl",
  circle: "rounded-full",
  pill: "rounded-full",
};

interface NodeShapeGraphicProps {
  shape: NodeShape;
  color: string;
  selected?: boolean;
}

/** Draws a node's shape filling its parent; shared by canvas nodes and the drag preview. */
export function NodeShapeGraphic({
  shape,
  color,
  selected = false,
}: NodeShapeGraphicProps) {
  const svgShape = SVG_SHAPES[shape];

  if (svgShape) {
    return (
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full overflow-visible"
        fill={color}
        stroke={selected ? "var(--accent-primary)" : "var(--border-subtle)"}
        strokeWidth={1.5}
        aria-hidden
      >
        {svgShape}
      </svg>
    );
  }

  return (
    <div
      className={cn(
        "absolute inset-0 border",
        CSS_SHAPE_CLASSES[shape],
        selected ? "border-brand" : "border-surface-border-subtle",
      )}
      style={{ backgroundColor: color }}
    />
  );
}

export function CanvasNodeView({ data, selected }: NodeProps<CanvasNode>) {
  const textColor =
    NODE_COLORS.find((pair) => pair.fill === data.color)?.text ??
    DEFAULT_NODE_COLOR.text;

  return (
    <div className="group relative h-full w-full">
      <NodeResizer
        isVisible={selected}
        minWidth={MIN_SIZE}
        minHeight={MIN_SIZE}
        keepAspectRatio={data.shape === "circle"}
        lineClassName="border-brand!"
        handleClassName="size-2.5! rounded-sm! border-brand! bg-base!"
      />

      <NodeShapeGraphic
        shape={data.shape}
        color={data.color}
        selected={selected}
      />

      <div
        className="relative flex h-full w-full items-center justify-center px-3 text-center text-sm"
        style={{ color: textColor }}
      >
        {data.label}
      </div>

      {HANDLES.map(({ id, position }) => (
        <Handle
          key={id}
          id={id}
          type="source"
          position={position}
          className="size-2.5! border border-surface-border! bg-copy-primary! opacity-0 transition-opacity group-hover:opacity-100"
        />
      ))}
    </div>
  );
}
