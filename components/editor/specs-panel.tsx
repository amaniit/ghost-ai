"use client";

import { useRoom } from "@liveblocks/react";
import { Download, FileText, LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";

import { SpecMarkdown } from "@/components/editor/spec-markdown";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

interface SpecItem {
  id: string;
  createdAt: string;
  filename: string;
}

const dateFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

function downloadUrl(projectId: string, specId: string) {
  return `/api/projects/${projectId}/specs/${specId}/download`;
}

/** Plain link so the browser handles the file download itself. */
function DownloadLink({
  projectId,
  spec,
  className,
}: {
  projectId: string;
  spec: SpecItem;
  className?: string;
}) {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      className={className}
      nativeButton={false}
      render={<a href={downloadUrl(projectId, spec.id)} download />}
    >
      <Download className="h-3.5 w-3.5" />
      <span className="sr-only">Download {spec.filename}</span>
    </Button>
  );
}

export function SpecsList({ refreshKey = 0 }: { refreshKey?: number }) {
  // The room id is the project id.
  const projectId = useRoom().id;
  const [specs, setSpecs] = useState<SpecItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<SpecItem | null>(null);

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/projects/${projectId}/specs`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Request failed");
        return response.json() as Promise<{ specs: SpecItem[] }>;
      })
      .then((data) => {
        setSpecs(data.specs);
        setError(null);
      })
      .catch((err: unknown) => {
        if ((err as Error).name !== "AbortError")
          setError("Could not load specs.");
      });
    return () => controller.abort();
  }, [projectId, attempt, refreshKey]);

  if (error)
    return (
      <div className="flex flex-col items-start gap-2 p-4">
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setError(null);
            setAttempt((n) => n + 1);
          }}
        >
          Try again
        </Button>
      </div>
    );

  if (!specs)
    return (
      <p
        role="status"
        className="flex items-center gap-2 p-4 text-xs text-copy-muted"
      >
        <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
        Loading specs…
      </p>
    );

  return (
    <>
      {specs.length === 0 ? (
        <p className="p-4 text-xs text-copy-muted">No specs yet.</p>
      ) : (
        <ScrollArea className="h-full">
          <ul className="flex flex-col gap-1.5 p-3">
            {specs.map((spec) => (
              <li
                key={spec.id}
                className="flex items-center gap-1 rounded-xl border border-surface-border bg-elevated pr-1 transition-colors hover:bg-subtle"
              >
                <button
                  type="button"
                  onClick={() => setSelected(spec)}
                  className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl p-2.5 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-ai/15 text-ai-text">
                    <FileText className="h-3.5 w-3.5" />
                  </span>
                  <span className="flex min-w-0 flex-col leading-tight">
                    <span className="truncate text-xs font-medium text-copy-primary">
                      {spec.filename}
                    </span>
                    <time
                      dateTime={spec.createdAt}
                      className="text-[11px] text-copy-muted"
                    >
                      {dateFormat.format(new Date(spec.createdAt))}
                    </time>
                  </span>
                </button>
                <DownloadLink
                  projectId={projectId}
                  spec={spec}
                  className="text-copy-muted hover:text-copy-primary"
                />
              </li>
            ))}
          </ul>
        </ScrollArea>
      )}
      <SpecPreview
        projectId={projectId}
        spec={selected}
        onClose={() => setSelected(null)}
      />
    </>
  );
}

function SpecPreview({
  projectId,
  spec,
  onClose,
}: {
  projectId: string;
  spec: SpecItem | null;
  onClose: () => void;
}) {
  // Content lives only while the modal is open for this spec.
  const [content, setContent] = useState<{ id: string; text: string } | null>(
    null,
  );
  const [failedId, setFailedId] = useState<string | null>(null);
  const specId = spec?.id;

  useEffect(() => {
    if (!specId) return;
    const controller = new AbortController();
    fetch(downloadUrl(projectId, specId), { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Request failed");
        return response.text();
      })
      .then((text) => setContent({ id: specId, text }))
      .catch((error: unknown) => {
        if ((error as Error).name !== "AbortError") setFailedId(specId);
      });
    return () => {
      controller.abort();
      setContent(null);
      setFailedId(null);
    };
  }, [projectId, specId]);

  const text = content && content.id === specId ? content.text : null;

  return (
    <Dialog open={Boolean(spec)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[85vh] flex-col sm:max-w-2xl">
        <DialogHeader className="pr-8">
          <DialogTitle className="truncate">{spec?.filename}</DialogTitle>
          <DialogDescription>
            {spec && dateFormat.format(new Date(spec.createdAt))}
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="min-h-0 flex-1 overflow-hidden rounded-lg border border-surface-border">
          <div className="max-h-[60vh] p-4">
            {text !== null ? (
              <SpecMarkdown content={text} />
            ) : failedId === specId && specId ? (
              <p role="alert" className="text-xs text-destructive">
                Could not load this spec.
              </p>
            ) : (
              <p
                role="status"
                className="flex items-center gap-2 text-xs text-copy-muted"
              >
                <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                Loading…
              </p>
            )}
          </div>
        </ScrollArea>
        <div className="flex justify-end gap-2">
          {spec && (
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<a href={downloadUrl(projectId, spec.id)} download />}
            >
              <Download className="h-3.5 w-3.5" />
              Download
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
