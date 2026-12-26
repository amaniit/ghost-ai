"use client";

import {
  FolderOpen,
  PanelLeftClose,
  Pencil,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { useProjectDialogsContext } from "@/components/editor/project-dialogs-provider";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/project";

interface ProjectSidebarProps {
  isOpen: boolean;
  ownedProjects: Project[];
  sharedProjects: Project[];
  onClose?: () => void;
}

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
}

function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-4 py-12 text-center">
      <div className="text-copy-faint">{icon}</div>
      <p className="text-sm font-medium text-copy-secondary">{title}</p>
      <p className="text-xs text-copy-muted">{description}</p>
    </div>
  );
}

interface ProjectItemProps {
  project: Project;
  onRename: (project: Project) => void;
  onDelete: (project: Project) => void;
}

function ProjectItem({ project, onRename, onDelete }: ProjectItemProps) {
  return (
    <li className="group flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm text-copy-secondary hover:bg-subtle">
      <Link
        href={`/editor/${project.id}`}
        className="min-w-0 flex-1 truncate hover:text-copy-primary"
      >
        {project.name}
      </Link>
      {project.isOwner ? (
        <div className="flex shrink-0 items-center gap-1 opacity-100 md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onRename(project)}
            aria-label={`Rename ${project.name}`}
            className="text-copy-muted hover:text-copy-primary"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onDelete(project)}
            aria-label={`Delete ${project.name}`}
            className="text-copy-muted hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ) : null}
    </li>
  );
}

export function ProjectSidebar({
  isOpen,
  ownedProjects: myProjects,
  sharedProjects,
  onClose,
}: ProjectSidebarProps) {
  const { openCreate, openRename, openDelete } = useProjectDialogsContext();

  return (
    <aside
      aria-label="Projects"
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={cn(
        "absolute top-0 bottom-0 left-0 z-20 flex w-72 flex-col border-r border-surface-border bg-surface/90 backdrop-blur-md transition-transform duration-200 ease-out",
        isOpen ? "translate-x-0" : "-translate-x-full",
      )}
    >
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-surface-border px-4">
        <h2 className="text-sm font-semibold text-copy-primary">Projects</h2>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          aria-label="Close sidebar"
          className="text-copy-muted hover:text-copy-primary"
        >
          <PanelLeftClose className="h-4 w-4" />
        </Button>
      </div>

      <Tabs defaultValue="my-projects" className="min-h-0 flex-1 gap-0">
        <div className="px-4 pt-3">
          <TabsList className="w-full">
            <TabsTrigger value="my-projects">My Project</TabsTrigger>
            <TabsTrigger value="shared">Shared</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="my-projects" className="overflow-y-auto">
          {myProjects.length > 0 ? (
            <ul className="flex flex-col gap-1 p-2">
              {myProjects.map((project) => (
                <ProjectItem
                  key={project.id}
                  project={project}
                  onRename={openRename}
                  onDelete={openDelete}
                />
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<FolderOpen className="h-8 w-8" />}
              title="No projects yet"
              description="Projects you create will appear here."
            />
          )}
        </TabsContent>
        <TabsContent value="shared" className="overflow-y-auto">
          {sharedProjects.length > 0 ? (
            <ul className="flex flex-col gap-1 p-2">
              {sharedProjects.map((project) => (
                <ProjectItem
                  key={project.id}
                  project={project}
                  onRename={openRename}
                  onDelete={openDelete}
                />
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<Users className="h-8 w-8" />}
              title="Nothing shared yet"
              description="Projects shared with you will appear here."
            />
          )}
        </TabsContent>
      </Tabs>

      <div className="shrink-0 border-t border-surface-border p-4">
        <Button className="w-full" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          New Project
        </Button>
      </div>
    </aside>
  );
}
