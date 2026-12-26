"use client";

import { Bot, Compass, Sparkles } from "lucide-react";
import { useState } from "react";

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
  const [isAiSidebarOpen, setIsAiSidebarOpen] = useState(true);

  return (
    <ProjectDialogsProvider>
      <div className="flex h-screen flex-col bg-base">
        <EditorNavbar
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
          project={project}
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
            className={cn(
              "h-full p-3 transition-[padding] duration-200 ease-out",
              isSidebarOpen && "lg:pl-[19.5rem]",
              isAiSidebarOpen && "md:pr-[21.5rem]",
            )}
          >
            <div className="workspace-grid flex h-full flex-col items-center justify-center-safe gap-4 overflow-y-auto rounded-2xl border border-surface-border bg-surface px-6 py-8 text-center">
              <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-surface-border-subtle bg-elevated text-brand">
                <Compass className="h-8 w-8" />
              </div>
              <p className="text-xs font-medium tracking-widest text-copy-secondary uppercase">
                Workspace shell
              </p>
              <h2 className="max-w-md text-xl font-medium text-balance lg:text-2xl text-copy-primary">
                Canvas and collaboration tooling land here next.
              </h2>
              <p className="max-w-lg text-sm leading-6 text-pretty text-copy-secondary">
                This room is ready for the shared architecture canvas and
                real-time presence. For now, the shell is wired with project
                context and navigation only.
              </p>
            </div>
          </main>
          <aside
            aria-label="AI assistant"
            aria-hidden={!isAiSidebarOpen}
            inert={!isAiSidebarOpen}
            className={cn(
              "absolute top-3 right-3 bottom-3 z-20 flex w-80 max-w-[calc(100%-1.5rem)] flex-col overflow-hidden rounded-2xl border border-surface-border bg-surface/90 backdrop-blur-md transition-transform duration-200 ease-out",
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
