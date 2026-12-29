"use client";

import { useLiveblocksFlow } from "@liveblocks/react-flow";
import {
  Background,
  BackgroundVariant,
  ConnectionLineType,
  ConnectionMode,
  MarkerType,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Connection,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useCallback, type DragEvent } from "react";

import { CanvasEdgeView } from "@/components/editor/canvas-edge";
import { CanvasNodeView } from "@/components/editor/canvas-node";
import { ShapePanel } from "@/components/editor/shape-panel";
import {
  CANVAS_EDGE_TYPE,
  CANVAS_NODE_TYPE,
  DEFAULT_EDGE_COLOR,
  DEFAULT_NODE_COLOR,
  NODE_SHAPES,
  SHAPE_DRAG_MIME,
  type CanvasEdge,
  type CanvasNode,
  type ShapeDragPayload,
} from "@/types/canvas";

const NODE_TYPES = { [CANVAS_NODE_TYPE]: CanvasNodeView };
const EDGE_TYPES = { [CANVAS_EDGE_TYPE]: CanvasEdgeView };

let idCounter = 0;

/** IDs are `<prefix>-<timestamp>-<counter>`. */
function createId(prefix: string) {
  idCounter += 1;
  return `${prefix}-${Date.now()}-${idCounter}`;
}

/** Parse and validate the drag payload; it comes from `dataTransfer`, so it is untrusted. */
function parseShapePayload(raw: string): ShapeDragPayload | null {
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;
    const { shape, width, height } = value as Record<string, unknown>;
    if (
      typeof shape !== "string" ||
      !(NODE_SHAPES as readonly string[]).includes(shape) ||
      typeof width !== "number" ||
      typeof height !== "number" ||
      !(width > 0) ||
      !(height > 0)
    ) {
      return null;
    }
    return { shape: shape as ShapeDragPayload["shape"], width, height };
  } catch {
    return null;
  }
}

export function FlowCanvas() {
  return (
    <ReactFlowProvider>
      <FlowCanvasInner />
    </ReactFlowProvider>
  );
}

function FlowCanvasInner() {
  const { screenToFlowPosition } = useReactFlow();

  const { nodes, edges, onNodesChange, onEdgesChange, onDelete } =
    useLiveblocksFlow<CanvasNode, CanvasEdge>({
      suspense: true,
      nodes: { initial: [] },
      edges: { initial: [] },
    });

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

  return (
    <div
      className="relative h-full w-full"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <ReactFlow
        nodes={nodes}
        nodeTypes={NODE_TYPES}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        edgeTypes={EDGE_TYPES}
        onConnect={handleConnect}
        connectionLineType={ConnectionLineType.SmoothStep}
        connectionLineStyle={{ stroke: DEFAULT_EDGE_COLOR, strokeWidth: 1.25 }}
        onDelete={onDelete}
        connectionMode={ConnectionMode.Loose}
        colorMode="dark"
        fitView
        proOptions={{ hideAttribution: true }}
        className="bg-base! [--xy-background-color:var(--bg-base)]"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1.5}
          color="var(--border-subtle)"
        />
        <MiniMap
          pannable
          zoomable
          bgColor="var(--bg-surface)"
          maskColor="color-mix(in srgb, var(--bg-base) 70%, transparent)"
          nodeColor="var(--bg-subtle)"
          nodeStrokeColor="var(--border-subtle)"
          className="overflow-hidden rounded-xl! border border-surface-border"
        />
      </ReactFlow>
      <ShapePanel />
    </div>
  );
}
