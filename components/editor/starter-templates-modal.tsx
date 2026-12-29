"use client";

import { getNodesBounds } from "@xyflow/react";
import { Import } from "lucide-react";

import { NodeShapeGraphic } from "@/components/editor/canvas-node";
import {
  CANVAS_TEMPLATES,
  type CanvasTemplate,
} from "@/components/editor/starter-templates";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { NODE_COLORS } from "@/types/canvas";

function TemplatePreview({ nodes, edges }: CanvasTemplate) {
  const { x, y, width, height } = getNodesBounds(nodes);
  const centers = new Map(
    nodes.map((node) => [
      node.id,
      {
        x: node.position.x + node.width / 2,
        y: node.position.y + node.height / 2,
      },
    ]),
  );

  return (
    <svg
      aria-hidden
      className="h-40 w-full rounded-xl bg-base"
      viewBox={`${x - 32} ${y - 32} ${width + 64} ${height + 64}`}
    >
      {edges.map((edge) => {
        const from = centers.get(edge.source);
        const to = centers.get(edge.target);
        if (!from || !to) return null;
        return (
          <line
            key={edge.id}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            className="stroke-copy-muted"
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
      {nodes.map(({ id, position, width, height, data }) => (
        <foreignObject key={id} {...position} width={width} height={height}>
          <div className="relative grid h-full place-items-center">
            <NodeShapeGraphic shape={data.shape} color={data.color} />
            <span
              className="relative max-w-28 text-center text-xl leading-tight font-medium"
              style={{ color: NODE_COLORS.find((c) => c.fill === data.color)?.text }}
            >
              {data.label}
            </span>
          </div>
        </foreignObject>
      ))}
    </svg>
  );
}

interface StarterTemplatesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (template: CanvasTemplate) => void;
}

export function StarterTemplatesModal({
  open,
  onOpenChange,
  onImport,
}: StarterTemplatesModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] grid-rows-[auto_minmax(0,1fr)] rounded-3xl border border-surface-border bg-surface p-5 text-copy-primary sm:max-w-[min(64rem,94vw)]">
        <DialogHeader className="pr-8">
          <DialogTitle>Starter templates</DialogTitle>
          <DialogDescription className="text-copy-secondary">
            Importing replaces all nodes and connections on this canvas for everyone in the room.
          </DialogDescription>
        </DialogHeader>
        <div className="grid min-h-0 gap-4 overflow-y-auto p-1 sm:grid-cols-2 lg:grid-cols-3">
          {CANVAS_TEMPLATES.map((template) => (
            <article
              key={template.id}
              className="flex flex-col gap-3 rounded-2xl border border-surface-border bg-elevated p-3"
            >
              <TemplatePreview {...template} />
              <div className="flex-1 space-y-1">
                <h3 className="font-semibold">{template.name}</h3>
                <p className="text-sm text-copy-secondary">{template.description}</p>
              </div>
              <Button
                className="rounded-xl bg-accent-dim text-brand hover:bg-brand/20"
                aria-label={`Import ${template.name}`}
                onClick={() => {
                  onImport(template);
                  onOpenChange(false);
                }}
              >
                <Import aria-hidden />
                Import
              </Button>
            </article>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
