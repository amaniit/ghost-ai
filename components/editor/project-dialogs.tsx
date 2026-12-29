"use client";

import type { FormEvent } from "react";

import { Notice } from "@/components/editor/editor-notice";
import { EditorDialog } from "@/components/editor/editor-dialog";
import { useProjectDialogsContext } from "@/components/editor/project-dialogs-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const INPUT_CLASS =
  "h-10 rounded-xl border-surface-border bg-subtle px-3 text-sm text-copy-primary placeholder:text-copy-faint focus-visible:border-brand focus-visible:ring-brand/30 dark:bg-subtle";

export function ProjectDialogs() {
  const {
    dialog,
    name,
    setName,
    slug,
    nameError,
    submitError,
    setSubmitError,
    canSubmit,
    isLoading,
    onOpenChange,
    close,
    submit,
  } = useProjectDialogsContext();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit();
  }

  const cancelButton = (
    <Button type="button" variant="ghost" onClick={close} disabled={isLoading}>
      Cancel
    </Button>
  );

  return (
    <>
      <EditorDialog
        open={dialog.type === "create"}
        onOpenChange={onOpenChange}
        title="Create project"
        description="Give your architecture workspace a name."
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Project name"
              aria-label="Project name"
              aria-invalid={nameError ? true : undefined}
              className={INPUT_CLASS}
              disabled={isLoading}
            />
            {nameError ? (
              <p role="alert" className="text-xs text-destructive">
                {nameError}
              </p>
            ) : null}
            <p className="text-xs text-copy-muted">
              Room ID:{" "}
              <span className="font-mono text-copy-secondary">
                {slug || "your-project-name"}
              </span>
            </p>
          </div>
          {submitError ? (
            <p role="alert" className="text-xs text-destructive">
              {submitError}
            </p>
          ) : null}
          <div className="flex justify-end gap-2">
            {cancelButton}
            <Button type="submit" disabled={!canSubmit || isLoading}>
              {isLoading ? "Creating..." : "Create"}
            </Button>
          </div>
        </form>
      </EditorDialog>

      <EditorDialog
        open={dialog.type === "rename"}
        onOpenChange={onOpenChange}
        title="Rename project"
        description={
          dialog.type === "rename"
            ? `Current name: ${dialog.project.name}`
            : undefined
        }
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Project name"
            aria-label="Project name"
            aria-invalid={nameError ? true : undefined}
            className={INPUT_CLASS}
            disabled={isLoading}
          />
          {nameError ? (
            <p role="alert" className="-mt-2 text-xs text-destructive">
              {nameError}
            </p>
          ) : null}
          {submitError ? (
            <p role="alert" className="-mt-2 text-xs text-destructive">
              {submitError}
            </p>
          ) : null}
          <div className="flex justify-end gap-2">
            {cancelButton}
            <Button type="submit" disabled={!canSubmit || isLoading}>
              {isLoading ? "Renaming..." : "Rename"}
            </Button>
          </div>
        </form>
      </EditorDialog>

      <EditorDialog
        open={dialog.type === "delete"}
        onOpenChange={onOpenChange}
        title="Delete project"
        description={
          dialog.type === "delete"
            ? `Are you sure you want to delete "${dialog.project.name}"? This action cannot be undone.`
            : undefined
        }
        footer={
          <>
            {cancelButton}
            <Button
              type="button"
              variant="destructive"
              onClick={() => void submit()}
              disabled={isLoading}
            >
              {isLoading ? "Deleting..." : "Delete"}
            </Button>
          </>
        }
      >
        {dialog.type === "delete" && submitError && (
          <Notice
            notice={{ kind: "error", message: submitError }}
            onDismiss={() => setSubmitError(null)}
          />
        )}
      </EditorDialog>
    </>
  );
}
