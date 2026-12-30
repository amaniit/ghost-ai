"use client";

import { useRoom, useUpdateMyPresence } from "@liveblocks/react/suspense";
import { useLiveblocksFlow } from "@liveblocks/react-flow";
import {
  Background,
  BackgroundVariant,
  ConnectionLineType,
  ConnectionMode,
  MarkerType,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Connection,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type MouseEvent,
} from "react";

import { CanvasControls } from "@/components/editor/canvas-controls";
import { CanvasEdgeView } from "@/components/editor/canvas-edge";
import { PendingEditContext } from "@/components/editor/canvas-edit-context";
import { CanvasNodeView } from "@/components/editor/canvas-node";
import { CanvasPresence } from "@/components/editor/canvas-presence";
import { CanvasTextNodeView } from "@/components/editor/canvas-text-node";
import { ShapePanel } from "@/components/editor/shape-panel";
import {
  instantiateTemplate,
  type CanvasTemplate,
} from "@/components/editor/starter-templates";
import { StarterTemplatesModal } from "@/components/editor/starter-templates-modal";
import { useCanvasAutosave, type SaveStatus } from "@/hooks/useCanvasAutosave";
import { useCanvasLoad } from "@/hooks/useCanvasLoad";
import { useDiagramSelection } from "@/hooks/useDiagramSelection";
import { useAiStatus } from "@/hooks/useAiStatus";
import { VIEWPORT_ANIMATION } from "@/hooks/useKeyboardShortcuts";
import { parseShapePayload } from "@/lib/shape-payload";
import {
  CANVAS_EDGE_TYPE,
  CANVAS_NODE_TYPE,
  CANVAS_TEXT_NODE_TYPE,
  DEFAULT_EDGE_COLOR,
  DEFAULT_NODE_COLOR,
  DEFAULT_TEXT_COLOR,
  DEFAULT_TEXT_FONT_SIZE,
  SHAPE_DRAG_MIME,
  TEXT_NODE_DEFAULT_WIDTH,
  type CanvasEdge,
  type CanvasFlowNode,
  type CanvasNode,
  type CanvasState,
  type CanvasTextNode,
} from "@/types/canvas";

const NODE_TYPES = {
  [CANVAS_NODE_TYPE]: CanvasNodeView,
  [CANVAS_TEXT_NODE_TYPE]: CanvasTextNodeView,
};
const EDGE_TYPES = { [CANVAS_EDGE_TYPE]: CanvasEdgeView };

/** IDs are `<prefix>-<uuid>`, so they stay unique across collaborating clients. */
function createId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`;
}

export interface CanvasSaveControls {
  status: SaveStatus;
  saveNow: () => void;
}

export interface FlowCanvasProps {
  projectId: string;
  onSaveChange: (controls: CanvasSaveControls) => void;
  templatesOpen: boolean;
  onTemplatesOpenChange: (open: boolean) => void;
  onTemplateImported: () => void;
  /** Whether the AI sidebar overlays the right edge of the canvas. */
  aiSidebarOpen?: boolean;
}

export function FlowCanvas(props: FlowCanvasProps) {
  return (
    <ReactFlowProvider>
      <FlowCanvasInner {...props} />
    </ReactFlowProvider>
  );
}

function FlowCanvasInner({
  projectId,
  onSaveChange,
  templatesOpen,
  onTemplatesOpenChange,
  onTemplateImported,
  aiSidebarOpen = false,
}: FlowCanvasProps) {
  const room = useRoom();
  const selection = useDiagramSelection();
  const updatePresence = useUpdateMyPresence();
  const { screenToFlowPosition, fitView } = useReactFlow();
  const pendingFit = useRef<string | null>(null);
  // Node that should open in editing mode as soon as it appears (local only).
  const [pendingEditId, setPendingEditId] = useState<string | null>(null);
  const pendingEdit = useMemo(
    () => ({
      pendingEditId,
      clearPendingEdit: () => setPendingEditId(null),
    }),
    [pendingEditId],
  );

  const { nodes, edges, onNodesChange, onEdgesChange, onDelete } =
    useLiveblocksFlow<CanvasFlowNode, CanvasEdge>({
      suspense: true,
      nodes: { initial: [] },
      edges: { initial: [] },
    });

  const loadState = useCanvasLoad({
    projectId,
    nodes,
    edges,
    apply: (canvas: CanvasState) =>
      room.batch(() => {
        onNodesChange(canvas.nodes.map((item) => ({ type: "add", item })));
        onEdgesChange(canvas.edges.map((item) => ({ type: "add", item })));
      }),
  });
  const autosave = useCanvasAutosave({
    projectId,
    nodes,
    edges,
    enabled: loadState === "ready",
  });
  const status: SaveStatus = loadState === "error" ? "error" : autosave.status;
  const { saveNow } = autosave;
  useEffect(() => {
    onSaveChange({ status, saveNow });
  }, [status, saveNow, onSaveChange]);

  function importTemplate(template: CanvasTemplate) {
    const next = instantiateTemplate(template);
    pendingFit.current = next.nodes[0].id;
    setPendingEditId(null);
    // Liveblocks ignores "remove" changes. Delete and add in one undo step.
    room.batch(() => {
      onDelete({ nodes, edges });
      onNodesChange(next.nodes.map((item) => ({ type: "add", item })));
      onEdgesChange(next.edges.map((item) => ({ type: "add", item })));
    });
    onTemplateImported();
  }

  // Only fit the importing client's viewport once React Flow has the new graph.
  useEffect(() => {
    if (!pendingFit.current || !nodes.some((node) => node.id === pendingFit.current)) return;
    pendingFit.current = null;
    void fitView(VIEWPORT_ANIMATION);
  }, [nodes, fitView]);

  // After an AI run ends, frame the whole diagram in the visible area (beside
  // the AI sidebar when it is open). Local to each client; the viewport is not shared.
  const { isThinking } = useAiStatus();
  const wasThinking = useRef(false);
  const sidebarOpenRef = useRef(aiSidebarOpen);
  useEffect(() => {
    sidebarOpenRef.current = aiSidebarOpen;
  }, [aiSidebarOpen]);
  useEffect(() => {
    if (wasThinking.current && !isThinking) {
      // Let the last synced nodes reach React Flow before measuring.
      const timer = setTimeout(() => {
        void fitView({
          ...VIEWPORT_ANIMATION,
          padding: {
            top: "60px",
            left: "60px",
            bottom: "100px",
            right: sidebarOpenRef.current ? "360px" : "60px",
          },
        });
      }, 400);
      wasThinking.current = isThinking;
      return () => clearTimeout(timer);
    }
    wasThinking.current = isThinking;
  }, [isThinking, fitView]);

  // The hook's `onConnect` creates untyped edges, so build our own arrow edge
  // and add it through `onEdgesChange` so Liveblocks still syncs it.
  const handleConnect = useCallback(
    (connection: Connection) => {
      const edge: CanvasEdge = {
        id: createId("edge"),
        type: CANVAS_EDGE_TYPE,
        source: connection.source,
        target: connection.target,
        sourceHandle: connection.sourceHandle,
        targetHandle: connection.targetHandle,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: DEFAULT_EDGE_COLOR,
          width: 16,
          height: 16,
        },
      };
      onEdgesChange([{ type: "add", item: edge }]);
    },
    [onEdgesChange],
  );

  const handleDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    if (!event.dataTransfer.types.includes(SHAPE_DRAG_MIME)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      const raw = event.dataTransfer.getData(SHAPE_DRAG_MIME);
      if (!raw) return;
      event.preventDefault();

      const payload = parseShapePayload(raw);
      if (!payload) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const node: CanvasNode = {
        id: createId(payload.shape),
        type: CANVAS_NODE_TYPE,
        position,
        width: payload.width,
        height: payload.height,
        data: {
          label: "",
          color: DEFAULT_NODE_COLOR.fill,
          shape: payload.shape,
        },
      };

      onNodesChange([{ type: "add", item: node }]);
    },
    [onNodesChange, screenToFlowPosition],
  );

  // Double-clicking empty canvas drops a text box there and starts typing.
  const handleDoubleClick = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      if (
        !(event.target instanceof Element) ||
        !event.target.classList.contains("react-flow__pane")
      ) {
        return;
      }

      const point = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const node: CanvasTextNode = {
        id: createId("text"),
        type: CANVAS_TEXT_NODE_TYPE,
        // Offset by the text box padding so the caret appears under the cursor.
        position: { x: point.x - 8, y: point.y - 14 },
        width: TEXT_NODE_DEFAULT_WIDTH,
        data: {
          label: "",
          color: DEFAULT_TEXT_COLOR,
          fontSize: DEFAULT_TEXT_FONT_SIZE,
        },
      };

      setPendingEditId(node.id);
      onNodesChange([{ type: "add", item: node }]);
    },
    [onNodesChange, screenToFlowPosition],
  );

  return (
    <div
      className="relative h-full w-full"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onDoubleClick={handleDoubleClick}
    >
      <PendingEditContext.Provider value={pendingEdit}>
        <ReactFlow
          {...selection}
          nodes={nodes}
          nodeTypes={NODE_TYPES}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          edgeTypes={EDGE_TYPES}
          onConnect={handleConnect}
          onMouseMove={(event) =>
            updatePresence({
              cursor: screenToFlowPosition({ x: event.clientX, y: event.clientY }),
            })
          }
          onMouseLeave={() => updatePresence({ cursor: null })}
          connectionLineType={ConnectionLineType.SmoothStep}
          connectionLineStyle={{
            stroke: DEFAULT_EDGE_COLOR,
            strokeWidth: 1.25,
          }}
          onDelete={onDelete}
          connectionMode={ConnectionMode.Loose}
          zoomOnDoubleClick={false}
          onPaneContextMenu={(event) => event.preventDefault()}
          colorMode="dark"
          fitView
          proOptions={{ hideAttribution: true }}
          className="ghost-canvas bg-base! [--xy-background-color:var(--bg-base)]"
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={22}
            size={1.3}
            color="var(--border-default)"
          />
        </ReactFlow>
      </PendingEditContext.Provider>
      <StarterTemplatesModal
        open={templatesOpen}
        onOpenChange={onTemplatesOpenChange}
        onImport={importTemplate}
      />
      <CanvasPresence />
      <CanvasControls />
      <ShapePanel />
    </div>
  );
}
