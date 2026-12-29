"use client";

import { createContext, useContext } from "react";

interface PendingEditContextValue {
  /** Node that should open in label-editing mode as soon as it mounts. */
  pendingEditId: string | null;
  clearPendingEdit: () => void;
}

/**
 * Lets the canvas ask a freshly created node to start editing. This is local
 * UI state on purpose: it is never written to the shared canvas storage, so
 * only the client that created the node starts typing.
 */
export const PendingEditContext = createContext<PendingEditContextValue>({
  pendingEditId: null,
  clearPendingEdit: () => {},
});

export function usePendingEdit() {
  return useContext(PendingEditContext);
}
