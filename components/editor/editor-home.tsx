"use client";

import { Compass, Plus } from "lucide-react";

import { useProjectDialogsContext } from "@/components/editor/project-dialogs-provider";
import { Button } from "@/components/ui/button";

export function EditorHome() {
  const { openCreate } = useProjectDialogsContext();

  return (
    <div className="flex flex-col items-center gap-4 px-6 py-10 text-center">
      <div className="mb-1 flex size-16 items-center justify-center rounded-[1.25rem] border border-surface-border bg-elevated text-brand">
        <Compass className="size-8" />
      </div>
      <p className="text-xs font-medium tracking-[0.2em] text-copy-muted uppercase">
        Workspace shell
      </p>
      <h1 className="max-w-lg text-xl font-medium text-copy-primary lg:text-2xl">
        Canvas and collaboration tooling land here next.
      </h1>
      <p className="max-w-lg text-sm leading-6 text-copy-muted">
        This room is ready for the shared architecture canvas, durable AI workflows,
        and real-time presence. For now, the shell is wired with project context
        and navigation only.
      </p>
      <Button className="group-data-[projects-open=true]/welcome:hidden" onClick={openCreate}>
        <Plus />
        New Project
      </Button>
    </div>
  );
}
