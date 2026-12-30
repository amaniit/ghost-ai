import {
  SelectionMode,
  useReactFlow,
  useStoreApi,
  type XYPosition,
} from "@xyflow/react";
import { useRef, type PointerEvent } from "react";

import type { CanvasEdge, CanvasFlowNode } from "@/types/canvas";

interface GroupDrag {
  pointerId: number;
  start: XYPosition;
  nodes: CanvasFlowNode[];
  moving: boolean;
}

function isCanvasTarget(target: EventTarget): target is Element {
  return (
    target instanceof Element &&
    !target.closest(
      'input, textarea, button, [contenteditable], [role="toolbar"]',
    )
  );
}

export function useDiagramSelection() {
  const store = useStoreApi<CanvasFlowNode, CanvasEdge>();
  const { screenToFlowPosition, getZoom } = useReactFlow();
  const drag = useRef<GroupDrag | null>(null);

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.shiftKey || !isCanvasTarget(event.target))
      return;

    event.preventDefault();
    event.stopPropagation();
    const { nodes, triggerNodeChanges } = store.getState();
    const nodeId = event.target
      .closest(".react-flow__node")
      ?.getAttribute("data-id");
    const inSelection = event.target.closest(
      ".react-flow__nodesselection-rect",
    );
    const selectAll = !nodeId && !inSelection;
    const group = nodes.filter(
      (node) =>
        !node.hidden &&
        node.selectable !== false &&
        (node.selected || node.id === nodeId || selectAll),
    );
    if (!group.length) return;

    triggerNodeChanges(
      group
        .filter((node) => !node.selected)
        .map(({ id }) => ({
          type: "select",
          id,
          selected: true,
        })),
    );
    if (selectAll && group.length > 1)
      store.setState({ nodesSelectionActive: true });

    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      pointerId: event.pointerId,
      start: screenToFlowPosition({ x: event.clientX, y: event.clientY }),
      nodes: group,
      moving: false,
    };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const point = screenToFlowPosition({ x: event.clientX, y: event.clientY });
    const dx = point.x - current.start.x;
    const dy = point.y - current.start.y;
    // Ignore small pointer movements during a click.
    if (!current.moving && Math.hypot(dx, dy) * getZoom() < 3) return;
    current.moving = true;
    store.getState().triggerNodeChanges(
      current.nodes.map(({ id, position }) => ({
        type: "position",
        id,
        position: { x: position.x + dx, y: position.y + dy },
        dragging: true,
      })),
    );
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    drag.current = null;
    if (current.moving) {
      store.getState().triggerNodeChanges(
        current.nodes.map(({ id }) => ({
          type: "position",
          id,
          dragging: false,
        })),
      );
    }
  }

  return {
    selectionOnDrag: true,
    selectionMode: SelectionMode.Partial,
    selectionKeyCode: null,
    // Middle or right button pans; left button selects. Scroll pans too.
    panOnDrag: [1, 2],
    panOnScroll: true,
    onPointerDownCapture: startDrag,
    onPointerMoveCapture: moveDrag,
    onPointerUpCapture: endDrag,
    onPointerCancelCapture: endDrag,
    onLostPointerCapture: endDrag,
  };
}
