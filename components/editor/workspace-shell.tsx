"use client";

import { useState } from "react";

import type { CanvasSaveControls } from "@/components/editor/flow-canvas";

import { AiSidebar } from "@/components/editor/ai-sidebar";
import { EditorCanvas } from "@/components/editor/editor-canvas";
import { EditorNavbar } from "@/components/editor/editor-navbar";
import { ProjectDialogsProvider } from "@/components/editor/project-dialogs-provider";
import { WorkspaceRoom } from "@/components/editor/workspace-room";
import { ProjectSidebar } from "@/components/editor/project-sidebar";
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
  const [roomAttempt, setRoomAttempt] = useState(0);
  const [isAiSidebarOpen, setIsAiSidebarOpen] = useState(true);
  const [save, setSave] = useState<CanvasSaveControls>({
    status: "idle",
    saveNow: () => {},
  });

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
          saveStatus={save.status}
          onSave={save.saveNow}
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
          <WorkspaceRoom key={roomAttempt} roomId={project.id}>
            <main
              className="group/workspace h-full p-3"
              data-ai-open={isAiSidebarOpen}
            >
              <div className="h-full overflow-hidden rounded-2xl border border-surface-border bg-base">
                <EditorCanvas
                  roomId={project.id}
                  onRetry={() => setRoomAttempt((n) => n + 1)}
                  aiSidebarOpen={isAiSidebarOpen}
                  onSaveChange={setSave}
                  templatesOpen={templatesOpen}
                  onTemplatesOpenChange={setTemplatesOpen}
                  onTemplateImported={() => {
                    setIsSidebarOpen(false);
                    setIsAiSidebarOpen(false);
                  }}
                />
              </div>
            </main>
            <AiSidebar
              isOpen={isAiSidebarOpen}
              onClose={() => setIsAiSidebarOpen(false)}
            />
          </WorkspaceRoom>
        </div>
      </div>
    </ProjectDialogsProvider>
  );
}
