import {
  useCanRedo,
  useCanUndo,
  useRedo,
  useUndo,
} from "@liveblocks/react/suspense";
import { useReactFlow } from "@xyflow/react";
import { Maximize, Minus, Plus, Redo2, Undo2, type LucideIcon } from "lucide-react";

import { useKeyboardShortcuts, VIEWPORT_ANIMATION } from "@/hooks/useKeyboardShortcuts";

interface ControlButtonProps {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  disabled?: boolean;
}

function ControlButton({ label, icon: Icon, onClick, disabled }: ControlButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-9 items-center justify-center rounded-full text-copy-secondary transition-colors enabled:hover:bg-accent-dim enabled:hover:text-brand focus-visible:outline-2 focus-visible:outline-brand disabled:opacity-35"
    >
      <Icon className="h-5 w-5" aria-hidden />
    </button>
  );
}

export function CanvasControls() {
  const flow = useReactFlow();
  const undo = useUndo();
  const redo = useRedo();
  const canUndo = useCanUndo();
  const canRedo = useCanRedo();

  useKeyboardShortcuts(flow, undo, redo);

  return (
    <div
      role="group"
      aria-label="Canvas controls"
      className="absolute bottom-24 left-6 z-10 flex items-center gap-1 rounded-full border border-surface-border bg-surface/90 p-1.5 shadow-lg backdrop-blur"
    >
      <ControlButton
        label="Zoom out"
        icon={Minus}
        onClick={() => flow.zoomOut(VIEWPORT_ANIMATION)}
      />
      <ControlButton
        label="Fit view"
        icon={Maximize}
        onClick={() => flow.fitView(VIEWPORT_ANIMATION)}
      />
      <ControlButton
        label="Zoom in"
        icon={Plus}
        onClick={() => flow.zoomIn(VIEWPORT_ANIMATION)}
      />
      <span aria-hidden className="mx-1 h-5 w-px bg-surface-border" />
      <ControlButton label="Undo" icon={Undo2} onClick={undo} disabled={!canUndo} />
      <ControlButton label="Redo" icon={Redo2} onClick={redo} disabled={!canRedo} />
    </div>
  );
}
