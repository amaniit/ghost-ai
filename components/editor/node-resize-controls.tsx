"use client";

import {
  NodeResizeControl,
  ResizeControlVariant,
  useNodeId,
  useStore,
  useStoreApi,
  type ControlLinePosition,
  type Node,
  type NodeChange,
} from "@xyflow/react";
import { useRef, type PointerEvent } from "react";

import { cn } from "@/lib/utils";

const EDGES: ControlLinePosition[] = ["top", "right", "bottom", "left"];

/** Which way each corner points: -1 is toward the node's top/left. */
const CORNERS = [
  { position: "top-left", dirX: -1, dirY: -1 },
  { position: "top-right", dirX: 1, dirY: -1 },
  { position: "bottom-left", dirX: -1, dirY: 1 },
  { position: "bottom-right", dirX: 1, dirY: 1 },
] as const;

interface Size {
  width: number;
  height: number;
}

interface NodeResizeControlsProps {
  isVisible: boolean;
  minWidth: number;
  minHeight: number;
  /** Lock the aspect ratio on the edges too (used by circles). */
  lockAspectRatio?: boolean;
  /** Called when a corner (proportional) resize starts. */
  onCornerResizeStart?: (size: Size) => void;
  /**
   * Node data to change along with each corner resize step (e.g. font size).
   * It is written in the same batch as the new size so neither can overwrite
   * the other with a stale copy.
   */
  getCornerDataPatch?: (size: Size) => Record<string, unknown>;
}

/**
 * Resize UI for a selected node: dragging an edge resizes along that axis,
 * dragging a corner resizes proportionally. Controls sit above the node's
 * graphic (`z-10`) so every edge can be grabbed, not just the right and
 * bottom ones.
 */
export function NodeResizeControls({
  isVisible,
  minWidth,
  minHeight,
  lockAspectRatio = false,
  onCornerResizeStart,
  getCornerDataPatch,
}: NodeResizeControlsProps) {
  if (!isVisible) return null;

  return (
    <>
      {EDGES.map((position) => (
        <NodeResizeControl
          key={position}
          position={position}
          variant={ResizeControlVariant.Line}
          minWidth={minWidth}
          minHeight={minHeight}
          keepAspectRatio={lockAspectRatio}
          className="canvas-resize-line z-10 border-brand/50!"
        />
      ))}
      {CORNERS.map((corner) => (
        <CornerHandle
          key={corner.position}
          {...corner}
          minWidth={minWidth}
          minHeight={minHeight}
          onResizeStart={onCornerResizeStart}
          getDataPatch={getCornerDataPatch}
        />
      ))}
    </>
  );
}

interface CornerHandleProps {
  position: (typeof CORNERS)[number]["position"];
  dirX: -1 | 1;
  dirY: -1 | 1;
  minWidth: number;
  minHeight: number;
  onResizeStart?: (size: Size) => void;
  getDataPatch?: (size: Size) => Record<string, unknown>;
}

interface CornerDrag {
  pointerX: number;
  pointerY: number;
  zoom: number;
  x: number;
  y: number;
  width: number;
  height: number;
  last: Size;
}

const round = (value: number) => Math.round(value * 100) / 100;

/**
 * Proportional corner resize. The scale follows how far the pointer has moved
 * along the node's diagonal, so sideways drift never changes the size (React
 * Flow's own aspect-ratio resize follows whichever axis gives the larger box,
 * which made a shape grow while the pointer was still moving inward). The
 * scale is clamped so the node stops at its minimum size.
 */
function CornerHandle({
  position,
  dirX,
  dirY,
  minWidth,
  minHeight,
  onResizeStart,
  getDataPatch,
}: CornerHandleProps) {
  const nodeId = useNodeId();
  const store = useStoreApi();
  const handleScale = useStore((state) => Math.max(1 / state.transform[2], 1));
  const drag = useRef<CornerDrag | null>(null);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !nodeId) return;
    const node = store.getState().nodeLookup.get(nodeId);
    if (!node) return;
    const width = node.width ?? node.measured.width ?? 0;
    const height = node.height ?? node.measured.height ?? 0;
    if (width <= 0 || height <= 0) return;

    event.stopPropagation();
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      zoom: store.getState().transform[2],
      x: node.position.x,
      y: node.position.y,
      width,
      height,
      last: { width, height },
    };
    onResizeStart?.({ width, height });
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || !nodeId) return;

    const dx = (event.clientX - start.pointerX) / start.zoom;
    const dy = (event.clientY - start.pointerY) / start.zoom;
    const diagonal = start.width ** 2 + start.height ** 2;
    const growth =
      (dx * dirX * start.width + dy * dirY * start.height) / diagonal;
    const minScale = Math.max(minWidth / start.width, minHeight / start.height);
    const scale = Math.max(1 + growth, minScale);

    const width = round(start.width * scale);
    const height = round(start.height * scale);
    if (width === start.last.width && height === start.last.height) return;
    start.last = { width, height };

    const position = {
      x: dirX < 0 ? round(start.x + start.width - width) : start.x,
      y: dirY < 0 ? round(start.y + start.height - height) : start.y,
    };
    const changes: NodeChange[] = [];
    if (dirX < 0 || dirY < 0) {
      changes.push({ id: nodeId, type: "position", position });
    }
    changes.push({
      id: nodeId,
      type: "dimensions",
      resizing: true,
      setAttributes: true,
      dimensions: { width, height },
    });

    const patch = getDataPatch?.({ width, height });
    const current = store.getState().nodeLookup.get(nodeId);
    if (patch && current) {
      const item: Node = {
        ...current.internals.userNode,
        position,
        width,
        height,
        data: { ...current.internals.userNode.data, ...patch },
      };
      changes.push({ id: nodeId, type: "replace", item });
    }
    store.getState().triggerNodeChanges(changes);
  }

  function handlePointerEnd(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (!start || !nodeId) return;
    store.getState().triggerNodeChanges([
      {
        id: nodeId,
        type: "dimensions",
        resizing: false,
        dimensions: start.last,
      },
    ]);
  }

  // The `react-flow__resize-control handle <corner>` classes reuse React
  // Flow's placement and cursor styles; `nodrag nopan` keep the canvas still.
  return (
    <div
      className={cn(
        "react-flow__resize-control handle nodrag nopan z-20",
        position.split("-"),
        "size-2.5! touch-none rounded-[3px]! border-brand! bg-surface! shadow-sm transition-colors hover:bg-brand!",
      )}
      style={{ scale: handleScale }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
    />
  );
}
