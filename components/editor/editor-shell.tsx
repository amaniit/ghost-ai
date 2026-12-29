"use client";

import { UserButton } from "@clerk/nextjs";
import { PanelLeftClose, PanelLeftOpen, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState, useSyncExternalStore, type ReactNode } from "react";

import { ProjectDialogsProvider } from "@/components/editor/project-dialogs-provider";
import { ProjectSidebar } from "@/components/editor/project-sidebar";
import { ShareDialog } from "@/components/editor/share-dialog";
import { WelcomeCopilot } from "@/components/editor/welcome-copilot";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/project";

interface EditorShellProps {
  ownedProjects: Project[];
  sharedProjects: Project[];
  children: ReactNode;
}

const desktopQuery = "(min-width: 64rem)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(desktopQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function EditorShell({
  ownedProjects,
  sharedProjects,
  children,
}: EditorShellProps) {
  const desktop = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(desktopQuery).matches,
    () => false,
  );
  const [projectsVisible, setProjectsVisible] = useState(true);
  const [aiVisible, setAiVisible] = useState(true);
  const [drawer, setDrawer] = useState<"projects" | "ai" | null>(null);
  const projectsOpen = desktop ? projectsVisible : drawer === "projects";
  const aiOpen = desktop ? aiVisible : drawer === "ai";
  const project = ownedProjects[0] ?? sharedProjects[0];
  const ToggleIcon = projectsOpen ? PanelLeftClose : PanelLeftOpen;

  function toggleProjects() {
    if (desktop) setProjectsVisible(!projectsVisible);
    else setDrawer(projectsOpen ? null : "projects");
  }

  function toggleAi() {
    if (desktop) setAiVisible(!aiVisible);
    else setDrawer(aiOpen ? null : "ai");
  }

  return (
    <ProjectDialogsProvider>
      <div className="flex h-dvh flex-col bg-base text-copy-primary">
        <header className="flex h-11 shrink-0 items-center gap-3 border-b border-surface-border bg-surface px-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleProjects}
            aria-label={projectsOpen ? "Close sidebar" : "Open sidebar"}
            aria-expanded={projectsOpen}
          >
            <ToggleIcon />
          </Button>
          <div className="mr-auto min-w-0 text-sm font-medium">
            {project ? (
              <Link className="block truncate hover:text-brand" href={`/editor/${project.id}`}>
                {project.name}
              </Link>
            ) : "Ghost AI"}
            <div className="text-xs font-normal text-copy-muted">Workspace</div>
          </div>
          {project && <ShareDialog key={project.id} project={project} />}
          <Button
            size="sm"
            onClick={toggleAi}
            aria-label={aiOpen ? "Close AI sidebar" : "Open AI sidebar"}
            aria-expanded={aiOpen}
          >
            <Sparkles /> AI
          </Button>
          <UserButton />
        </header>
        <div className="relative flex min-h-0 flex-1 overflow-hidden p-3">
          {!desktop && drawer && (
            <button
              aria-label="Dismiss panel"
              onClick={() => setDrawer(null)}
              className="absolute inset-0 z-10 bg-base/60 backdrop-blur-[1px]"
            />
          )}
          <ProjectSidebar
            isOpen={projectsOpen}
            ownedProjects={ownedProjects}
            sharedProjects={sharedProjects}
            onClose={toggleProjects}
            welcome
          />
          <main data-projects-open={projectsOpen} className={cn(
            "group/welcome workspace-grid relative flex min-w-0 flex-1 flex-col justify-center-safe overflow-y-auto rounded-3xl border border-surface-border bg-surface",
            projectsOpen && "lg:ml-[18.75rem]",
            aiOpen && "lg:mr-[21.5rem]",
          )}>
            {children}
          </main>
          {aiOpen && <WelcomeCopilot />}
        </div>
      </div>
    </ProjectDialogsProvider>
  );
}
