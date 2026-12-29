"use client";

import {
  FolderOpen,
  PanelLeftClose,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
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
  welcome?: boolean;
  currentRoomId?: string;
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
  highlighted?: boolean;
  isCurrent?: boolean;
  onRename: (project: Project) => void;
  onDelete: (project: Project) => void;
}

function ProjectItem({
  project,
  isCurrent,
  highlighted = isCurrent,
  onRename,
  onDelete,
}: ProjectItemProps) {
  return (
    <li
      className={cn(
        "group flex items-center justify-between gap-2 rounded-xl border border-transparent px-3 py-2 text-sm text-copy-secondary hover:bg-subtle",
        highlighted &&
          "border-brand/30 bg-accent-dim text-copy-primary hover:bg-accent-dim",
      )}
    >
      {highlighted ? (
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand"
        />
      ) : null}
      <Link
        href={`/editor/${project.id}`}
        aria-current={isCurrent ? "page" : undefined}
        className={cn(
          "min-w-0 flex-1 truncate hover:text-copy-primary",
          highlighted && "font-medium text-copy-primary",
        )}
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
  welcome = false,
  currentRoomId,
  onClose,
}: ProjectSidebarProps) {
  const { openCreate, openRename, openDelete } = useProjectDialogsContext();

  const CloseIcon = welcome ? X : PanelLeftClose;
  const preview = welcome ? myProjects[0] ?? sharedProjects[0] : undefined;

  return (
    <aside
      aria-label="Projects"
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={cn(
        "absolute top-3 bottom-3 left-3 z-20 flex w-72 max-w-[calc(100%-1.5rem)] flex-col overflow-hidden rounded-2xl border border-surface-border bg-surface/90 backdrop-blur-md transition-transform duration-200 ease-out",
        welcome && "rounded-3xl bg-surface [&_ul]:p-3 [&_li]:rounded-2xl [&_li]:px-2 [&_li]:py-1.5",
        isOpen ? "translate-x-0" : "-translate-x-[calc(100%+1rem)]",
      )}
    >
      <div className={cn("flex shrink-0 items-center justify-between border-b border-surface-border px-4", welcome ? "h-12" : "h-14")}>
        <h2 className="text-sm font-semibold text-copy-primary">Projects</h2>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          aria-label="Close sidebar"
          className="text-copy-muted hover:text-copy-primary"
        >
          <CloseIcon className="h-4 w-4" />
        </Button>
      </div>

      <Tabs defaultValue={preview && !preview.isOwner ? "shared" : "my-projects"} className="min-h-0 flex-1 gap-0">
        <div className={welcome ? "px-3 pt-3" : "px-4 pt-3"}>
          <TabsList
            className={cn(
              "w-full",
              welcome && "rounded-xl bg-subtle [&_[data-active]]:border-transparent [&_[data-active]]:bg-base",
            )}
          >
            <TabsTrigger value="my-projects">
              {welcome ? "My Projects" : "My Project"}
            </TabsTrigger>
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
                  highlighted={welcome ? project.id === preview?.id : undefined}
                  isCurrent={project.id === currentRoomId}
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
                  highlighted={welcome ? project.id === preview?.id : undefined}
                  isCurrent={project.id === currentRoomId}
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

      <div className={cn("shrink-0 border-t border-surface-border", welcome ? "p-3" : "p-4")}>
        <Button className="w-full" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          New Project
        </Button>
      </div>
    </aside>
  );
}
