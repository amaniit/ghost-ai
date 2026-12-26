"use client";

import { useCallback, useState } from "react";

import { MOCK_PROJECTS } from "@/lib/mock-projects";
import {
  PROJECT_NAME_PATTERN,
  sanitizeProjectName,
  slugify,
} from "@/lib/slug";
import type { Project } from "@/types/project";

const NAME_RULE_MESSAGE =
  "Only letters, numbers, hyphens (-) and underscores (_) are allowed.";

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
  const [name, setNameState] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Disallowed characters are stripped as the user types, with a warning
  // that stays until the next input that contains only allowed characters.
  const setName = useCallback((value: string) => {
    const clean = sanitizeProjectName(value);
    setNameState(clean);
    setNameError(clean === value ? null : NAME_RULE_MESSAGE);
  }, []);

  const close = useCallback(() => {
    setDialog({ type: "closed" });
    setNameState("");
    setNameError(null);
  }, []);

  const openCreate = useCallback(() => {
    setNameState("");
    setNameError(null);
    setDialog({ type: "create" });
  }, []);

  const openRename = useCallback((project: Project) => {
    setNameState(project.name);
    setNameError(null);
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

  const slug = slugify(name);
  const isNameValid = PROJECT_NAME_PATTERN.test(name);

  const submit = useCallback(async () => {
    if (isLoading || dialog.type === "closed") return;
    if (dialog.type !== "delete" && !isNameValid) return;

    setIsLoading(true);
    try {
      // Mock only: update local state in place of an API call.
      if (dialog.type === "create") {
        setProjects((prev) => [
          { id: `mock-${Date.now()}`, name, isOwner: true },
          ...prev,
        ]);
      } else if (dialog.type === "rename") {
        const { id } = dialog.project;
        setProjects((prev) =>
          prev.map((p) => (p.id === id ? { ...p, name } : p)),
        );
      } else {
        const { id } = dialog.project;
        setProjects((prev) => prev.filter((p) => p.id !== id));
      }
      close();
    } finally {
      setIsLoading(false);
    }
  }, [close, dialog, isLoading, isNameValid, name]);

  return {
    projects,
    dialog,
    name,
    setName,
    slug,
    nameError,
    canSubmit: dialog.type === "delete" || isNameValid,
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
