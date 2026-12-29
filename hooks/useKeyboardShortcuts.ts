import type { ReactFlowInstance } from "@xyflow/react";
import { useEffect } from "react";

export const VIEWPORT_ANIMATION = { duration: 200 };

export function useKeyboardShortcuts(
  flow: ReactFlowInstance,
  undo: () => void,
  redo: () => void,
) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const { target, key, metaKey, ctrlKey, shiftKey } = event;
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.altKey ||
        (target instanceof HTMLElement &&
          (target.isContentEditable || target.closest('input, textarea, [role="textbox"]')))
      ) {
        return;
      }

      if (metaKey || ctrlKey) {
        const letter = key.toLowerCase();
        if (letter === "z" || (letter === "y" && !shiftKey)) {
          event.preventDefault();
          if (shiftKey || letter === "y") redo();
          else undo();
        }
      } else if (key === "+" || key === "=") {
        event.preventDefault();
        void flow.zoomIn(VIEWPORT_ANIMATION);
      } else if (key === "-") {
        event.preventDefault();
        void flow.zoomOut(VIEWPORT_ANIMATION);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [flow, undo, redo]);
}
