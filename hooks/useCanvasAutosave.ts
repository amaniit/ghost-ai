import { useCallback, useEffect, useRef, useState } from "react";

import type { CanvasEdge, CanvasFlowNode } from "@/types/canvas";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

export const AUTOSAVE_DEBOUNCE_MS = 1500;

interface UseCanvasAutosaveOptions {
  projectId: string;
  nodes: CanvasFlowNode[];
  edges: CanvasEdge[];
  /** Saving stays off until the saved canvas has been checked, so an empty room never overwrites it. */
  enabled: boolean;
}

/** Debounced autosave of the canvas through `PUT /api/projects/[projectId]/canvas`. */
export function useCanvasAutosave({
  projectId,
  nodes,
  edges,
  enabled,
}: UseCanvasAutosaveOptions) {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const latest = useRef({ nodes, edges });
  const lastSaved = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inFlight = useRef(false);
  const rerun = useRef(false);

  useEffect(() => {
    latest.current = { nodes, edges };
  }, [nodes, edges]);

  const save = useCallback(async () => {
    if (inFlight.current) {
      rerun.current = true;
      return;
    }
    inFlight.current = true;
    try {
      do {
        rerun.current = false;
        const body = JSON.stringify(latest.current);
        if (body === lastSaved.current) {
          setStatus((current) => (current === "idle" ? current : "saved"));
          continue;
        }
        setStatus("saving");
        const response = await fetch(`/api/projects/${projectId}/canvas`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body,
        });
        if (!response.ok) throw new Error("Save failed");
        lastSaved.current = body;
        setStatus("saved");
      } while (rerun.current);
    } catch {
      setStatus("error");
    } finally {
      inFlight.current = false;
    }
  }, [projectId]);

  // The first enabled render is the baseline (already stored or just loaded).
  useEffect(() => {
    if (!enabled) return;
    if (lastSaved.current === null) {
      lastSaved.current = JSON.stringify({ nodes, edges });
      return;
    }
    timer.current = setTimeout(() => void save(), AUTOSAVE_DEBOUNCE_MS);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [enabled, nodes, edges, save]);

  const saveNow = useCallback(() => {
    if (!enabled) return;
    if (timer.current) clearTimeout(timer.current);
    void save();
  }, [enabled, save]);

  return { status, saveNow };
}
