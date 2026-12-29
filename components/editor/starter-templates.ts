import { MarkerType } from "@xyflow/react";

import {
  CANVAS_EDGE_TYPE,
  CANVAS_NODE_TYPE,
  DEFAULT_EDGE_COLOR,
  NODE_COLORS,
  SHAPE_DEFAULT_SIZES,
  type CanvasEdge,
  type CanvasNode,
  type NodeColor,
  type NodeShape,
  type ShapeSize,
} from "@/types/canvas";

export interface CanvasTemplate {
  id: string;
  name: string;
  description: string;
  nodes: (CanvasNode & ShapeSize)[];
  edges: CanvasEdge[];
}

const [, blue, purple, orange, red, pink, green, teal] = NODE_COLORS;

// Author layouts by center so different shapes line up on the same lane.
function node(
  id: string,
  label: string,
  shape: NodeShape,
  color: NodeColor,
  x: number,
  y: number,
): CanvasNode & ShapeSize {
  const { width, height } = SHAPE_DEFAULT_SIZES[shape];
  return {
    id,
    type: CANVAS_NODE_TYPE,
    position: { x: x - width / 2, y: y - height / 2 },
    width,
    height,
    data: { label, shape, color: color.fill, fontScale: 1.5 },
  };
}

function edge(
  source: string,
  target: string,
  sourceHandle = "right",
  targetHandle = "left",
): CanvasEdge {
  return {
    id: `${source}-${target}`,
    type: CANVAS_EDGE_TYPE,
    source,
    target,
    sourceHandle,
    targetHandle,
    markerEnd: {
      type: MarkerType.ArrowClosed,
      color: DEFAULT_EDGE_COLOR,
      width: 16,
      height: 16,
    },
  };
}

export const CANVAS_TEMPLATES: CanvasTemplate[] = [
  {
    id: "microservices",
    name: "Microservices",
    description: "An API gateway routes requests to two services, each with its own database.",
    nodes: [
      node("client", "Client", "circle", blue, 0, 100),
      node("gateway", "API gateway", "hexagon", purple, 210, 100),
      node("users", "User service", "rectangle", teal, 450, 0),
      node("orders", "Order service", "rectangle", green, 450, 200),
      node("user-db", "Users", "cylinder", orange, 680, 0),
      node("order-db", "Orders", "cylinder", orange, 680, 200),
    ],
    edges: [
      edge("client", "gateway"),
      edge("gateway", "users", "top"),
      edge("gateway", "orders", "bottom"),
      edge("users", "user-db"),
      edge("orders", "order-db"),
    ],
  },
  {
    id: "ci-cd",
    name: "CI/CD pipeline",
    description: "Each push triggers a build and tests. Passing builds deploy and failures alert the team.",
    nodes: [
      node("push", "Git push", "pill", blue, 0, 100),
      node("build", "Build", "rectangle", purple, 230, 100),
      node("tests", "Tests pass?", "diamond", orange, 450, 100),
      node("deploy", "Deploy", "pill", green, 680, 0),
      node("alert", "Notify team", "pill", red, 680, 200),
    ],
    edges: [
      edge("push", "build"),
      edge("build", "tests"),
      edge("tests", "deploy", "top"),
      edge("tests", "alert", "bottom"),
    ],
  },
  {
    id: "event-driven",
    name: "Event-driven system",
    description: "An order event reaches independent consumers for inventory, email and analytics.",
    nodes: [
      node("orders", "Order service", "rectangle", blue, 0, 150),
      node("bus", "Event bus", "hexagon", orange, 260, 150),
      node("stock", "Inventory", "pill", teal, 520, 0),
      node("email", "Email", "pill", pink, 520, 150),
      node("analytics", "Analytics", "pill", purple, 520, 300),
    ],
    edges: [
      edge("orders", "bus"),
      edge("bus", "stock", "top"),
      edge("bus", "email"),
      edge("bus", "analytics", "bottom"),
    ],
  },
];

export function instantiateTemplate(template: CanvasTemplate) {
  const prefix = crypto.randomUUID();
  return {
    nodes: template.nodes.map((node) => ({ ...node, id: `${prefix}-${node.id}` })),
    edges: template.edges.map((edge) => ({
      ...edge,
      id: `${prefix}-${edge.id}`,
      source: `${prefix}-${edge.source}`,
      target: `${prefix}-${edge.target}`,
    })),
  };
}
