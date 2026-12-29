"use client";

import { Bot, Sparkles } from "lucide-react";
import { useState } from "react";

import { EditorCanvas } from "@/components/editor/editor-canvas";
import { EditorNavbar } from "@/components/editor/editor-navbar";
import { ProjectDialogsProvider } from "@/components/editor/project-dialogs-provider";
import { ProjectSidebar } from "@/components/editor/project-sidebar";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/project";

interface WorkspaceShellProps {
  project: Project;
  ownedProjects: Project[];
  sharedProjects: Project[];
}

export function WorkspaceShell({
  project,
  ownedProjects,
  sharedProjects,
}: WorkspaceShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [isAiSidebarOpen, setIsAiSidebarOpen] = useState(true);

  return (
    <ProjectDialogsProvider>
      <div className="flex h-screen flex-col bg-base">
        <EditorNavbar
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
          project={project}
          onOpenTemplates={() => setTemplatesOpen(true)}
          isAiSidebarOpen={isAiSidebarOpen}
          onToggleAiSidebar={() => setIsAiSidebarOpen((open) => !open)}
        />
        <div className="relative min-h-0 flex-1 overflow-hidden">
          {isSidebarOpen ? (
            <div
              aria-hidden="true"
              onClick={() => setIsSidebarOpen(false)}
              className="absolute inset-0 z-10 bg-base/60 backdrop-blur-[1px] md:hidden"
            />
          ) : null}
          <ProjectSidebar
            isOpen={isSidebarOpen}
            ownedProjects={ownedProjects}
            sharedProjects={sharedProjects}
            currentRoomId={project.id}
            onClose={() => setIsSidebarOpen(false)}
          />
          <main
            className="group/workspace h-full p-3"
            data-ai-open={isAiSidebarOpen}
          >
            <div className="h-full overflow-hidden rounded-2xl border border-surface-border bg-base">
              <EditorCanvas
                roomId={project.id}
                templatesOpen={templatesOpen}
                onTemplatesOpenChange={setTemplatesOpen}
                onTemplateImported={() => {
                  setIsSidebarOpen(false);
                  setIsAiSidebarOpen(false);
                }}
              />
            </div>
          </main>
          <aside
            aria-label="AI assistant"
            aria-hidden={!isAiSidebarOpen}
            inert={!isAiSidebarOpen}
            className={cn(
              "absolute top-20 right-3 bottom-3 z-20 flex w-80 sm:top-3 max-w-[calc(100%-1.5rem)] flex-col overflow-hidden rounded-2xl border border-surface-border bg-surface/90 backdrop-blur-md transition-transform duration-200 ease-out",
              isAiSidebarOpen
                ? "translate-x-0"
                : "translate-x-[calc(100%+1rem)]",
            )}
          >
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-surface-border px-4">
              <div className="flex flex-col leading-tight">
                <h2 className="text-sm font-semibold text-copy-primary">
                  AI Copilot
                </h2>
                <span className="text-xs text-copy-secondary">
                  Placeholder panel
                </span>
              </div>
              <Sparkles className="h-4 w-4 text-ai-text" />
            </div>
            <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
              <div className="flex items-center gap-3 rounded-2xl border border-surface-border bg-elevated p-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ai/15 text-ai-text">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-medium text-copy-primary">
                    Chat surface pending
                  </p>
                  <p className="text-xs text-copy-secondary">
                    The toggle is wired. Messaging and generation are out of
                    scope for now.
                  </p>
                </div>
              </div>
            </div>
            <div className="m-4 mt-0 rounded-2xl border border-dashed border-surface-border-subtle bg-base p-4">
              <p className="text-xs font-medium tracking-widest text-copy-secondary uppercase">
                Future hooks
              </p>
              <p className="mt-1 text-xs text-copy-secondary">
                Prompt composer, run status, and architecture guidance will
                attach to this sidebar.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </ProjectDialogsProvider>
  );
}
