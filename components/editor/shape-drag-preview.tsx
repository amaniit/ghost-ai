"use client";

import { useStore } from "@xyflow/react";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

import { NodeShapeGraphic } from "@/components/editor/canvas-node";
import {
  DEFAULT_NODE_COLOR,
  SHAPE_DEFAULT_SIZES,
  type NodeShape,
} from "@/types/canvas";

export interface ShapeDragState {
  shape: NodeShape;
  /** Cursor position (viewport coordinates) when the drag started. */
  x: number;
  y: number;
}

interface ShapeDragPreviewProps {
  drag: ShapeDragState | null;
}

/**
 * Ghost of the shape being dragged from the shape panel. Its top-left corner
 * follows the cursor, which is where the node's top-left lands on drop, and it
 * is drawn at the drop size scaled by the current canvas zoom.
 */
export function ShapeDragPreview({ drag }: ShapeDragPreviewProps) {
  const zoom = useStore((state) => state.transform[2]);
  const ref = useRef<HTMLDivElement>(null);

  // `dragover` fires on the page for the whole drag and, unlike `drag`,
  // carries reliable cursor coordinates in every browser.
  useEffect(() => {
    if (!drag) return;
    const move = (event: globalThis.DragEvent) => {
      if (ref.current) {
        ref.current.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
      }
    };
    window.addEventListener("dragover", move);
    return () => window.removeEventListener("dragover", move);
  }, [drag]);

  if (!drag) return null;

  const { width, height } = SHAPE_DEFAULT_SIZES[drag.shape];

  return createPortal(
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-50 opacity-60"
      style={{ transform: `translate(${drag.x}px, ${drag.y}px)` }}
    >
      <div
        className="relative"
        style={{ width: width * zoom, height: height * zoom }}
      >
        <NodeShapeGraphic shape={drag.shape} color={DEFAULT_NODE_COLOR.fill} />
      </div>
    </div>,
    document.body,
  );
}
