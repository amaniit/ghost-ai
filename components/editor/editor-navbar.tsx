"use client";

import { UserButton } from "@clerk/nextjs";
import { LayoutTemplate, PanelLeftClose, PanelLeftOpen, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { SaveStatus } from "@/hooks/useCanvasAutosave";

import { SaveButton } from "@/components/editor/save-button";
import { ShareDialog } from "@/components/editor/share-dialog";
import type { Project } from "@/types/project";

interface EditorNavbarProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  /** Workspace mode: shows the project name and share / AI sidebar actions. */
  project?: Project;
  onOpenTemplates?: () => void;
  isAiSidebarOpen?: boolean;
  onToggleAiSidebar?: () => void;
  saveStatus?: SaveStatus;
  onSave?: () => void;
}

export function EditorNavbar({
  isSidebarOpen,
  onToggleSidebar,
  project,
  onOpenTemplates,
  isAiSidebarOpen = false,
  onToggleAiSidebar,
  saveStatus = "idle",
  onSave,
}: EditorNavbarProps) {
  const ToggleIcon = isSidebarOpen ? PanelLeftClose : PanelLeftOpen;

  return (
    <header className="relative z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-surface-border bg-surface px-3">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleSidebar}
          aria-label={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
          aria-expanded={isSidebarOpen}
          className="shrink-0 text-copy-muted hover:text-copy-primary"
        >
          <ToggleIcon className="h-5 w-5" />
        </Button>
        {project ? (
          <div className="flex min-w-0 flex-col leading-tight">
            <h1 className="truncate text-sm font-medium text-copy-primary">
              {project.name}
            </h1>
            <span className="text-xs text-copy-muted">Workspace</span>
          </div>
        ) : null}
      </div>
      <div className="flex items-center justify-end gap-2">
        {project ? (
          <>
            <Button
              variant="outline"
              size="sm"
              aria-label="Starter templates"
              aria-haspopup="dialog"
              onClick={onOpenTemplates}
            >
              <LayoutTemplate aria-hidden />
              <span className="hidden sm:inline">Templates</span>
            </Button>
            <SaveButton status={saveStatus} onSave={() => onSave?.()} />
            <ShareDialog key={project.id} project={project} />
            <Button
              size="sm"
              onClick={onToggleAiSidebar}
              aria-label={
                isAiSidebarOpen ? "Close AI sidebar" : "Open AI sidebar"
              }
              aria-expanded={isAiSidebarOpen}
              className="bg-ai text-copy-primary hover:bg-ai/80"
            >
              <Sparkles className="h-4 w-4" />
              AI
            </Button>
          </>
        ) : null}
        {!project && <UserButton />}
      </div>
    </header>
  );
}
