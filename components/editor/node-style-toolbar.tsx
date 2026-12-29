"use client";

import { NodeToolbar, Position } from "@xyflow/react";
import { Minus, Plus } from "lucide-react";

import { cn } from "@/lib/utils";

export interface ColorSwatch {
  name: string;
  /** Value written to the node when the swatch is picked. */
  value: string;
  /** Swatch inner color. */
  fill: string;
  /** Swatch outline color. */
  outline: string;
}

interface NodeStyleToolbarProps {
  /** Label for the swatch group, e.g. "Node color". */
  colorLabel: string;
  swatches: readonly ColorSwatch[];
  activeColor: string;
  onColorChange: (value: string) => void;
  onTextSmaller: () => void;
  onTextLarger: () => void;
  canShrinkText: boolean;
  canGrowText: boolean;
}

const ICON_BUTTON =
  "flex size-7 items-center justify-center rounded-lg text-copy-secondary transition-colors hover:bg-accent-dim hover:text-brand focus-visible:outline-2 focus-visible:outline-brand disabled:pointer-events-none disabled:opacity-30";

/** Floating toolbar above a single selected node: color swatches and text size. */
export function NodeStyleToolbar({
  colorLabel,
  swatches,
  activeColor,
  onColorChange,
  onTextSmaller,
  onTextLarger,
  canShrinkText,
  canGrowText,
}: NodeStyleToolbarProps) {
  return (
    <NodeToolbar position={Position.Top} offset={14}>
      <div
        role="toolbar"
        aria-label="Node style"
        className="nodrag nopan nowheel flex items-center gap-2 rounded-2xl border border-surface-border bg-surface/95 px-2.5 py-1.5 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.8)] backdrop-blur"
        // Keep focus where it is so picking a color or size does not end a label edit.
        onMouseDown={(event) => event.preventDefault()}
      >
        <div
          role="radiogroup"
          aria-label={colorLabel}
          className="flex items-center gap-1.5"
        >
          {swatches.map((swatch) => {
            const isActive = swatch.value === activeColor;
            return (
              <button
                key={swatch.value}
                type="button"
                role="radio"
                aria-checked={isActive}
                aria-label={swatch.name}
                title={swatch.name}
                onClick={() => onColorChange(swatch.value)}
                className={cn(
                  "size-5 rounded-full border-2 border-current transition-[scale,box-shadow] hover:scale-110 hover:shadow-[0_0_5px_1px_color-mix(in_srgb,currentColor_45%,transparent)] focus-visible:outline-2 focus-visible:outline-brand",
                  isActive &&
                    "ring-2 ring-brand ring-offset-2 ring-offset-surface",
                )}
                style={{
                  backgroundColor: swatch.fill,
                  color: swatch.outline,
                }}
              />
            );
          })}
        </div>

        <div aria-hidden className="h-5 w-px bg-surface-border" />

        <div
          className="flex items-center gap-0.5"
          aria-label="Text size"
          role="group"
        >
          <button
            type="button"
            aria-label="Smaller text"
            title="Smaller text"
            disabled={!canShrinkText}
            onClick={onTextSmaller}
            className={ICON_BUTTON}
          >
            <Minus className="size-4" aria-hidden />
          </button>
          <span
            aria-hidden
            className="w-4 text-center text-xs font-semibold text-copy-muted"
          >
            A
          </span>
          <button
            type="button"
            aria-label="Larger text"
            title="Larger text"
            disabled={!canGrowText}
            onClick={onTextLarger}
            className={ICON_BUTTON}
          >
            <Plus className="size-4" aria-hidden />
          </button>
        </div>
      </div>
    </NodeToolbar>
  );
}
