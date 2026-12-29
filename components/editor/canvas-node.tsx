"use client";

import { useReactFlow, type NodeProps } from "@xyflow/react";
import { useState, type CSSProperties, type ReactNode } from "react";

import { ConnectionHandles } from "@/components/editor/connection-handles";
import { NodeLabel } from "@/components/editor/node-label";
import { NodeResizeControls } from "@/components/editor/node-resize-controls";
import { NodeStyleToolbar } from "@/components/editor/node-style-toolbar";
import {
  MAX_FONT_SIZE,
  MIN_FONT_SIZE,
  getShapeFontSize,
  getShapeMinSize,
  getShapeTextInsets,
  stepShapeFontScale,
} from "@/lib/node-text";
import { cn } from "@/lib/utils";
import {
  DEFAULT_NODE_COLOR,
  NODE_COLORS,
  SHAPE_DEFAULT_SIZES,
  type CanvasNode,
  type NodeShape,
} from "@/types/canvas";

const LABEL_PLACEHOLDER = "Add text";

/** Fill/outline pairs shown in the color picker. */
const COLOR_SWATCHES = NODE_COLORS.map((pair) => ({
  name: pair.name,
  value: pair.fill,
  fill: pair.fill,
  outline: pair.text,
}));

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

const SHAPE_SHADOW = "drop-shadow(0 8px 12px rgb(0 0 0 / 0.45))";
const SHAPE_SELECTED_GLOW =
  "drop-shadow(0 0 10px color-mix(in srgb, var(--accent-primary) 40%, transparent))";

/** Draws a node's shape filling its parent; shared by canvas nodes and the drag preview. */
export function NodeShapeGraphic({
  shape,
  color,
  selected = false,
}: NodeShapeGraphicProps) {
  const svgShape = SVG_SHAPES[shape];

  if (svgShape) {
    const style: CSSProperties = {
      filter: selected
        ? `${SHAPE_SHADOW} ${SHAPE_SELECTED_GLOW}`
        : SHAPE_SHADOW,
    };
    return (
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className={cn(
          "absolute inset-0 h-full w-full overflow-visible transition-[stroke] duration-150",
          selected
            ? "stroke-[color:var(--accent-primary)]"
            : "stroke-[color:var(--border-subtle)] group-hover:stroke-[color:var(--text-muted)]",
        )}
        style={style}
        fill={color}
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
        "absolute inset-0 border transition-[border-color,box-shadow] duration-150",
        CSS_SHAPE_CLASSES[shape],
        selected
          ? "border-brand shadow-[0_8px_24px_-10px_rgba(0,0,0,0.75),0_0_0_4px_var(--accent-primary-dim)]"
          : "border-surface-border-subtle shadow-[0_8px_24px_-10px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.05)] group-hover:border-copy-muted",
      )}
      style={{ backgroundColor: color }}
    />
  );
}

export function CanvasNodeView({
  id,
  data,
  selected,
  width,
  height,
}: NodeProps<CanvasNode>) {
  const { updateNodeData } = useReactFlow<CanvasNode>();
  const [isEditing, setIsEditing] = useState(false);

  const { shape } = data;
  const nodeWidth = width ?? SHAPE_DEFAULT_SIZES[shape].width;
  const nodeHeight = height ?? SHAPE_DEFAULT_SIZES[shape].height;
  const minSize = getShapeMinSize(shape);
  const fontScale = data.fontScale ?? 1;
  const fontSize = getShapeFontSize(shape, nodeWidth, nodeHeight, fontScale);

  const colorPair =
    NODE_COLORS.find((pair) => pair.fill === data.color) ?? DEFAULT_NODE_COLOR;

  function changeTextSize(direction: 1 | -1) {
    updateNodeData(id, {
      fontScale: stepShapeFontScale(
        shape,
        nodeWidth,
        nodeHeight,
        fontScale,
        direction,
      ),
    });
  }

  return (
    <div className="group relative h-full w-full">
      <NodeResizeControls
        isVisible={selected}
        minWidth={minSize.width}
        minHeight={minSize.height}
        lockAspectRatio={shape === "circle"}
      />

      <NodeStyleToolbar
        colorLabel="Node color"
        swatches={COLOR_SWATCHES}
        activeColor={colorPair.fill}
        onColorChange={(color) => updateNodeData(id, { color })}
        onTextSmaller={() => changeTextSize(-1)}
        onTextLarger={() => changeTextSize(1)}
        canShrinkText={fontSize > MIN_FONT_SIZE}
        canGrowText={fontSize < MAX_FONT_SIZE}
      />

      <NodeShapeGraphic shape={shape} color={colorPair.fill} selected={selected} />

      {/* `nopan` keeps a double-click here from zooming or panning the canvas. */}
      <div
        className="nopan absolute flex items-center justify-center text-center"
        style={{ ...getShapeTextInsets(shape), color: colorPair.text }}
        onDoubleClick={() => setIsEditing(true)}
      >
        <NodeLabel
          label={data.label}
          placeholder={LABEL_PLACEHOLDER}
          isEditing={isEditing}
          onLabelChange={(label) => updateNodeData(id, { label })}
          onEditingEnd={() => setIsEditing(false)}
          style={{ fontSize }}
        />
      </div>

      <ConnectionHandles />
    </div>
  );
}
