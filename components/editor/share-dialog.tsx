"use client";

import { Check, Link2, Share2, UserMinus } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import {
  Notice,
  FloatingNotice,
  type EditorNotice,
} from "@/components/editor/editor-notice";
import { EditorDialog } from "@/components/editor/editor-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Collaborator, Project } from "@/types/project";

interface ShareProps {
  project: Project;
}

export function ShareDialog({ project }: ShareProps) {
  const [open, setOpen] = useState(false);
  const [people, setPeople] = useState(project.collaborators);
  const [notice, notify] = useState<EditorNotice | null>(null);

  const notification = notice && (
    <Notice notice={notice} onDismiss={() => notify(null)} />
  );

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        aria-label="Share project"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Share2 className="h-4 w-4" />
        <span className="hidden sm:inline">Share</span>
      </Button>
      {open && (
        <EditorDialog
          open
          onOpenChange={setOpen}
          title="Share project"
          description={project.name}
          className="break-words [&_[data-slot=dialog-description]]:text-copy-secondary"
        >
          <ShareContent
            project={project}
            people={people}
            setPeople={setPeople}
            notify={notify}
          />
          {notification}
        </EditorDialog>
      )}
      {!open && notification && <FloatingNotice>{notification}</FloatingNotice>}
    </>
  );
}

interface ShareContentProps extends ShareProps {
  people: Collaborator[] | undefined;
  notify: (notice: EditorNotice | null) => void;
  setPeople: (people: Collaborator[] | undefined) => void;
}

function ShareContent({
  project,
  people,
  setPeople,
  notify,
}: ShareContentProps) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const listRequest = useRef<AbortController | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [revision, setRevision] = useState(0);
  const [copied, setCopied] = useState(false);
  const endpoint = `/api/projects/${encodeURIComponent(project.id)}/collaborators`;

  useEffect(() => {
    // Revalidate the workspace snapshot without blocking the form or list.
    const controller = new AbortController();
    listRequest.current = controller;
    const signal = AbortSignal.any([
      controller.signal,
      AbortSignal.timeout(35000),
    ]);
    fetch(endpoint + "?profiles=1", { signal, cache: "no-store" })
      .then(async (response) => {
        if (controller.signal.aborted) return;
        if (response.redirected || [401, 403, 404].includes(response.status)) {
          setPeople(undefined);
          setLoadError(
            "Access unavailable. Refresh the workspace to check your session.",
          );
          return;
        }
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!signal.aborted) setPeople(data.collaborators);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setLoadError("Could not refresh collaborators.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [endpoint, revision, setPeople]);

  function refreshList() {
    setLoading(true);
    setLoadError("");
    setRevision((value) => value + 1);
  }

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function update(method: "POST" | "DELETE", address: string) {
    setBusy(true);
    notify(null);
    const invite = method === "POST";
    const target = address.trim().toLowerCase();
    try {
      const response = await fetch(endpoint, {
        method,
        signal: AbortSignal.timeout(15000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: address }),
      });
      const data = await response.json();
      if (!response.ok) {
        notify({
          kind: "error",
          message:
            data.error ||
            (invite
              ? "Could not share the project."
              : "Could not revoke access."),
        });
        return;
      }
      const updated: Collaborator[] = data.collaborators;
      if (updated.some((person) => person.email === target) !== invite) {
        notify({
          kind: "error",
          message: "Could not confirm the access change. Please retry.",
        });
        refreshList();
        return;
      }
      // An invite can finish before the initial list request.
      listRequest.current?.abort();
      setPeople(updated);
      notify({
        kind: "success",
        message: invite
          ? `Project successfully shared with ${target}.`
          : `Access revoked for ${target}.`,
      });
      refreshList();
      if (method === "POST") setEmail("");
    } catch (reason) {
      notify({
        kind: "error",
        message:
          reason instanceof Error && reason.name === "TimeoutError"
            ? "Update timed out. Reopen Share to check access."
            : invite
              ? "Could not confirm sharing. Check the collaborator list."
              : "Could not confirm removal. Check the collaborator list.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(
        new URL(
          `/editor/${encodeURIComponent(project.id)}`,
          window.location.origin,
        ).href,
      );
      setCopied(true);
    } catch {
      notify({ kind: "error", message: "Could not copy the project link." });
    }
  }

  return (
    <>
      {project.isOwner && (
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void update("POST", email);
          }}
        >
          <Input
            type="email"
            placeholder="Email address"
            aria-label="Email address"
            required
            maxLength={254}
            value={email}
            disabled={busy}
            onChange={(event) => setEmail(event.target.value)}
            className="min-w-0 rounded-xl border-surface-border-subtle bg-surface font-sans text-copy-primary caret-brand placeholder:text-copy-secondary/80 disabled:opacity-80 dark:bg-surface [color-scheme:dark] autofill:[-webkit-text-fill-color:var(--text-primary)]"
          />
          <Button
            type="submit"
            disabled={busy || !email.trim()}
            className="rounded-xl bg-brand text-primary-foreground hover:bg-brand/90"
          >
            Invite
          </Button>
        </form>
      )}
      <section
        aria-busy={busy || (loading && !people)}
        className="min-w-0 space-y-2"
      >
        <h3 className="text-sm font-medium">Collaborators</h3>
        {(busy || (loading && !people)) && (
          <p role="status" className="text-sm text-copy-secondary">
            {busy ? "Updating…" : "Loading collaborators…"}
          </p>
        )}
        {loadError && !loading && (
          <div className="space-y-2">
            <p role="alert" className="text-sm text-state-error">
              {loadError} {people && "Showing the last known list."}
            </p>
            <Button variant="outline" size="sm" onClick={refreshList}>
              Retry loading collaborators
            </Button>
          </div>
        )}
        {!busy && people?.length === 0 && (
          <p className="text-sm text-copy-secondary">No collaborators yet.</p>
        )}
        <ul className="max-h-64 space-y-2 overflow-y-auto">
          {people?.map((person) => (
            <li
              key={person.email}
              className="flex items-center gap-3 py-1 text-sm"
            >
              {person.imageUrl && (
                <Image
                  unoptimized
                  src={person.imageUrl}
                  alt=""
                  width={32}
                  height={32}
                  className="size-8 rounded-full object-cover"
                />
              )}
              <div className="min-w-0 flex-1">
                {person.name && <p className="font-medium">{person.name}</p>}
                <p className="break-all text-copy-secondary">{person.email}</p>
              </div>
              {project.isOwner && (
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={busy}
                  aria-label={`Remove ${person.email}`}
                  title="Remove collaborator"
                  className="text-copy-secondary hover:text-state-error"
                  onClick={() => update("DELETE", person.email)}
                >
                  <UserMinus className="size-4" />
                </Button>
              )}
            </li>
          ))}
        </ul>
      </section>
      {project.isOwner && (
        <Button variant="outline" onClick={copyLink} aria-live="polite">
          {copied ? <Check /> : <Link2 />}
          {copied ? "Copied!" : "Copy project link"}
        </Button>
      )}
    </>
  );
}
