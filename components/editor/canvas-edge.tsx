"use client";

import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  useReactFlow,
  type EdgeProps,
} from "@xyflow/react";
import { useState } from "react";

import { cn } from "@/lib/utils";
import {
  DEFAULT_EDGE_COLOR,
  type CanvasEdge,
  type CanvasFlowNode,
} from "@/types/canvas";

export function CanvasEdgeView({
  id,
  data,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  selected,
}: EdgeProps<CanvasEdge>) {
  const { updateEdgeData } = useReactFlow<CanvasFlowNode, CanvasEdge>();
  const [hovered, setHovered] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const label = data?.label ?? "";
  const active = hovered || selected || draft !== null;
  const [path, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 8,
  });

  function saveLabel() {
    if (draft !== null && draft !== label) {
      updateEdgeData(id, { label: draft });
    }
    if (!draft) setHovered(false);
    setDraft(null);
  }

  return (
    <>
      <g
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onDoubleClick={() => setDraft(label)}
      >
        <BaseEdge
          id={id}
          path={path}
          markerEnd={markerEnd}
          interactionWidth={28}
          style={{
            stroke: DEFAULT_EDGE_COLOR,
            strokeWidth: 1.25,
            opacity: active ? 1 : 0.65,
          }}
        />
      </g>

      {(label || active) && (
        <EdgeLabelRenderer>
          <div
            className={cn(
              "nodrag nopan nowheel absolute grid rounded-full border bg-elevated px-2 py-0.5 text-xs whitespace-pre text-copy-primary",
              active ? "border-brand" : "border-surface-border-subtle",
              draft === null && !label
                ? "pointer-events-none border-transparent text-copy-muted"
                : "pointer-events-auto cursor-text",
            )}
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onDoubleClick={(event) => {
              event.stopPropagation();
              if (draft === null) setDraft(label);
            }}
          >
            {draft === null ? (
              label || "Double-click to label"
            ) : (
              <>
                <span aria-hidden className="invisible col-start-1 row-start-1 min-w-20 px-1">
                  {draft}
                </span>
                <input
                  autoFocus
                  aria-label="Edge label"
                  className="col-start-1 row-start-1 w-0 min-w-full bg-transparent text-center outline-none"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onBlur={saveLabel}
                  onKeyDown={(event) => {
                    event.stopPropagation();
                    if (event.nativeEvent.isComposing) return;
                    if (event.key === "Enter" || event.key === "Escape") {
                      event.preventDefault();
                      event.currentTarget.blur();
                    }
                  }}
                />
              </>
            )}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
