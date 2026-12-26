"use client";

import { Check, Link2, Share2, UserMinus } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

import { EditorDialog } from "@/components/editor/editor-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Collaborator, Project } from "@/types/project";

interface ShareProps {
  project: Project;
}

export function ShareDialog({ project }: ShareProps) {
  const [open, setOpen] = useState(false);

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
          <ShareContent project={project} />
        </EditorDialog>
      )}
    </>
  );
}

function ShareContent({ project }: ShareProps) {
  const [people, setPeople] = useState<Collaborator[]>([]);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const endpoint = `/api/projects/${encodeURIComponent(project.id)}/collaborators`;

  useEffect(() => {
    const controller = new AbortController();
    fetch(endpoint, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        const data = await response.json();
        setPeople(data.collaborators);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError("Could not load collaborators.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });
    return () => controller.abort();
  }, [endpoint]);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function update(method: "POST" | "DELETE", address: string) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: address }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Could not update access.");
        return;
      }
      setPeople(data.collaborators);
      if (method === "POST") setEmail("");
    } catch {
      setError("Could not update access. Please try again.");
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
      setError("Could not copy the project link.");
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
      <section aria-busy={busy} className="min-w-0 space-y-2">
        <h3 className="text-sm font-medium">Collaborators</h3>
        {busy && (
          <p role="status" className="text-sm text-copy-secondary">
            Updating…
          </p>
        )}
        {!busy && !error && !people.length && (
          <p className="text-sm text-copy-secondary">No collaborators yet.</p>
        )}
        <ul className="max-h-64 space-y-2 overflow-y-auto">
          {people.map((person) => (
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
      {error && (
        <p role="alert" className="text-sm text-state-error">
          {error}
        </p>
      )}
      {project.isOwner && (
        <Button variant="outline" onClick={copyLink} aria-live="polite">
          {copied ? <Check /> : <Link2 />}
          {copied ? "Copied!" : "Copy project link"}
        </Button>
      )}
    </>
  );
}
