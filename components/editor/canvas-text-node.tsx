"use client";

import { useReactFlow, type NodeProps } from "@xyflow/react";
import { useEffect, useRef, useState } from "react";

import { usePendingEdit } from "@/components/editor/canvas-edit-context";
import { ConnectionHandles } from "@/components/editor/connection-handles";
import { NodeLabel } from "@/components/editor/node-label";
import { NodeResizeControls } from "@/components/editor/node-resize-controls";
import { NodeStyleToolbar } from "@/components/editor/node-style-toolbar";
import {
  getFontSizeStep,
  MAX_FONT_SIZE,
  MIN_FONT_SIZE,
  clampFontSize,
} from "@/lib/node-text";
import { cn } from "@/lib/utils";
import {
  NODE_COLORS,
  TEXT_NODE_MIN_SIZE,
  type CanvasTextNode,
} from "@/types/canvas";

/** Swatches pick the text color itself, so fill and outline are both the text color. */
const COLOR_SWATCHES = NODE_COLORS.map((pair) => ({
  name: pair.name,
  value: pair.text,
  fill: pair.text,
  outline: pair.text,
}));

/** Free-floating, resizable text created by double-clicking the canvas. */
export function CanvasTextNodeView({
  id,
  data,
  selected,
}: NodeProps<CanvasTextNode>) {
  const { updateNodeData, deleteElements } = useReactFlow<CanvasTextNode>();
  const { pendingEditId, clearPendingEdit } = usePendingEdit();
  // A node created by double-clicking the canvas opens straight into editing.
  const [isEditing, setIsEditing] = useState(pendingEditId === id);
  const cornerResizeStart = useRef<{ width: number; fontSize: number } | null>(
    null,
  );

  useEffect(() => {
    if (pendingEditId === id) clearPendingEdit();
  }, [pendingEditId, id, clearPendingEdit]);

  function handleEditingEnd(label: string) {
    setIsEditing(false);
    // Leaving an empty text box behind is just clutter, so drop it.
    if (label.trim().length === 0) deleteElements({ nodes: [{ id }] });
  }

  function changeTextSize(direction: 1 | -1) {
    updateNodeData(id, {
      fontSize: clampFontSize(
        data.fontSize +
          direction * getFontSizeStep(data.fontSize - (direction < 0 ? 1 : 0)),
      ),
    });
  }

  return (
    <div className="group relative h-full min-h-7 w-full">
      {/* Edge drags change the box (the text re-wraps); corner drags scale the text with it. */}
      <NodeResizeControls
        isVisible={selected}
        minWidth={TEXT_NODE_MIN_SIZE.width}
        minHeight={TEXT_NODE_MIN_SIZE.height}
        onCornerResizeStart={({ width }) => {
          cornerResizeStart.current = { width, fontSize: data.fontSize };
        }}
        getCornerDataPatch={({ width }) => {
          const start = cornerResizeStart.current;
          if (!start || start.width <= 0) return {};
          return {
            fontSize: clampFontSize((start.fontSize * width) / start.width),
          };
        }}
      />

      <NodeStyleToolbar
        colorLabel="Text color"
        swatches={COLOR_SWATCHES}
        activeColor={data.color}
        onColorChange={(color) => updateNodeData(id, { color })}
        onTextSmaller={() => changeTextSize(-1)}
        onTextLarger={() => changeTextSize(1)}
        canShrinkText={data.fontSize > MIN_FONT_SIZE}
        canGrowText={data.fontSize < MAX_FONT_SIZE}
      />

      {/* `nopan` keeps a double-click here from zooming or panning the canvas. */}
      <div
        className={cn(
          "nopan h-full w-full rounded-lg border border-dashed px-2 py-1 text-left transition-colors",
          selected
            ? "border-transparent"
            : "border-transparent group-hover:border-surface-border-subtle",
        )}
        onDoubleClick={() => setIsEditing(true)}
      >
        <NodeLabel
          label={data.label}
          placeholder="Type something"
          isEditing={isEditing}
          onLabelChange={(label) => updateNodeData(id, { label })}
          onEditingEnd={handleEditingEnd}
          style={{ fontSize: data.fontSize, color: data.color }}
        />
      </div>

      <ConnectionHandles />
    </div>
  );
}
