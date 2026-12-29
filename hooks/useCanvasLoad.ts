import { useEffect, useRef, useState } from "react";

import type { CanvasEdge, CanvasFlowNode, CanvasState } from "@/types/canvas";

interface UseCanvasLoadOptions {
  projectId: string;
  nodes: CanvasFlowNode[];
  edges: CanvasEdge[];
  /** Adds the saved canvas to the shared room in one batch. */
  apply: (canvas: CanvasState) => void;
}

export type CanvasLoadState = "loading" | "ready" | "error";

/**
 * Loads the saved canvas once, and only into an empty Liveblocks room, so an
 * active collaboration is never overwritten.
 */
export function useCanvasLoad({
  projectId,
  nodes,
  edges,
  apply,
}: UseCanvasLoadOptions) {
  const [state, setState] = useState<CanvasLoadState>("loading");
  const latest = useRef({ nodes, edges, apply });
  const started = useRef(false);

  useEffect(() => {
    latest.current = { nodes, edges, apply };
  });

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    async function load() {
      if (latest.current.nodes.length || latest.current.edges.length) {
        setState("ready");
        return;
      }
      try {
        const response = await fetch(`/api/projects/${projectId}/canvas`);
        if (!response.ok) throw new Error("Load failed");
        const { canvas } = (await response.json()) as {
          canvas: CanvasState | null;
        };
        // Re-check: a collaborator may have filled the room while we fetched.
        const current = latest.current;
        if (canvas && !current.nodes.length && !current.edges.length) {
          current.apply(canvas);
        }
        setState("ready");
      } catch {
        setState("error");
      }
    }
    void load();
  }, [projectId]);

  return state;
}
