"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import { useEditorNotify } from "@/components/editor/editor-notice";
import {
  PROJECT_NAME_PATTERN,
  buildRoomId,
  slugify,
  generateSuffix,
  sanitizeProjectName,
} from "@/lib/slug";
import type { Project } from "@/types/project";

const NAME_RULE_MESSAGE =
  "Only letters, numbers, hyphens (-) and underscores (_) are allowed.";

export type ProjectDialogState =
  | { type: "closed" }
  | { type: "create" }
  | { type: "rename"; project: Project }
  | { type: "delete"; project: Project };

async function request(
  url: string,
  method: "POST" | "PATCH" | "DELETE",
  body?: unknown,
): Promise<Response> {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(data?.error ?? "Something went wrong. Please try again.");
  }
  return res;
}

/**
 * Manages dialog state, form state, and project mutations (create / rename /
 * delete) against the project API.
 */
export function useProjectDialogs() {
  const router = useRouter();
  const notify = useEditorNotify();
  const pathname = usePathname();
  const [dialog, setDialog] = useState<ProjectDialogState>({ type: "closed" });
  const [name, setNameState] = useState("");
  const [suffix, setSuffix] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Disallowed characters are stripped as the user types, with a warning
  // that stays until the next input that contains only allowed characters.
  const setName = useCallback((value: string) => {
    const clean = sanitizeProjectName(value);
    setNameState(clean);
    setNameError(clean === value ? null : NAME_RULE_MESSAGE);
    setSubmitError(null);
  }, []);

  const close = useCallback(() => {
    setDialog({ type: "closed" });
    setNameState("");
    setNameError(null);
    setSubmitError(null);
  }, []);

  const openCreate = useCallback(() => {
    setNameState("");
    setNameError(null);
    setSubmitError(null);
    setSuffix(generateSuffix());
    setDialog({ type: "create" });
  }, []);

  const openRename = useCallback((project: Project) => {
    setNameState(project.name);
    setNameError(null);
    setSubmitError(null);
    setDialog({ type: "rename", project });
  }, []);

  const openDelete = useCallback((project: Project) => {
    setSubmitError(null);
    setDialog({ type: "delete", project });
  }, []);

  const onOpenChange = useCallback(
    (open: boolean) => {
      if (!open && !isLoading) close();
    },
    [close, isLoading],
  );

  // The preview shows only the typed slug; the unique suffix is appended on
  // submit. The room ID doubles as the project ID so both stay aligned.
  const slug = slugify(name);
  const roomId = buildRoomId(name, suffix);
  const isNameValid = PROJECT_NAME_PATTERN.test(name);

  const submit = useCallback(async () => {
    if (isLoading || dialog.type === "closed") return;
    if (dialog.type !== "delete" && !isNameValid) return;

    setIsLoading(true);
    setSubmitError(null);
    try {
      if (dialog.type === "create") {
        await request("/api/projects", "POST", { id: roomId, name });
        close();
        router.push(`/editor/${roomId}`);
      } else if (dialog.type === "rename") {
        await request(`/api/projects/${dialog.project.id}`, "PATCH", { name });
        close();
        router.refresh();
      } else {
        const { id } = dialog.project;
        const response = await request(`/api/projects/${id}`, "DELETE");
        const result = await response.json().catch(() => null);
        if (result?.success !== true) {
          throw new Error(
            "Could not confirm deletion. Refresh the project list to check.",
          );
        }
        notify({
          kind: "success",
          message: `Project “${dialog.project.name}” deleted successfully.`,
        });
        close();
        if (pathname === `/editor/${id}`) {
          router.push("/editor");
        } else {
          router.refresh();
        }
      }
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    close,
    dialog,
    isLoading,
    isNameValid,
    name,
    notify,
    pathname,
    roomId,
    router,
  ]);

  return {
    dialog,
    name,
    setName,
    slug,
    nameError,
    submitError,
    setSubmitError,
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
