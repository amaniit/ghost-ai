"use client";

import { useCallback, useState } from "react";

import { MOCK_PROJECTS } from "@/lib/mock-projects";
import { slugify } from "@/lib/slug";
import type { Project } from "@/types/project";

export type ProjectDialogState =
  | { type: "closed" }
  | { type: "create" }
  | { type: "rename"; project: Project }
  | { type: "delete"; project: Project };

/**
 * Manages project list (mock), dialog state, form state, and loading state
 * for the create / rename / delete project dialogs. No API calls or persistence.
 */
export function useProjectDialogs() {
  const [projects, setProjects] = useState<Project[]>(MOCK_PROJECTS);
  const [dialog, setDialog] = useState<ProjectDialogState>({ type: "closed" });
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const close = useCallback(() => {
    setDialog({ type: "closed" });
    setName("");
  }, []);

  const openCreate = useCallback(() => {
    setName("");
    setDialog({ type: "create" });
  }, []);

  const openRename = useCallback((project: Project) => {
    setName(project.name);
    setDialog({ type: "rename", project });
  }, []);

  const openDelete = useCallback((project: Project) => {
    setDialog({ type: "delete", project });
  }, []);

  const onOpenChange = useCallback(
    (open: boolean) => {
      if (!open && !isLoading) close();
    },
    [close, isLoading],
  );

  const trimmedName = name.trim();
  const slug = slugify(name);

  const submit = useCallback(async () => {
    if (isLoading || dialog.type === "closed") return;
    if (dialog.type !== "delete" && !trimmedName) return;

    setIsLoading(true);
    try {
      // Mock only: update local state in place of an API call.
      if (dialog.type === "create") {
        setProjects((prev) => [
          { id: `mock-${Date.now()}`, name: trimmedName, isOwner: true },
          ...prev,
        ]);
      } else if (dialog.type === "rename") {
        const { id } = dialog.project;
        setProjects((prev) =>
          prev.map((p) => (p.id === id ? { ...p, name: trimmedName } : p)),
        );
      } else {
        const { id } = dialog.project;
        setProjects((prev) => prev.filter((p) => p.id !== id));
      }
      close();
    } finally {
      setIsLoading(false);
    }
  }, [close, dialog, isLoading, trimmedName]);

  return {
    projects,
    dialog,
    name,
    setName,
    slug,
    canSubmit: dialog.type === "delete" || trimmedName.length > 0,
    isLoading,
    openCreate,
    openRename,
    openDelete,
    onOpenChange,
    close,
    submit,
  };
}

export type ProjectDialogsApi = ReturnType<typeof useProjectDialogs>;
