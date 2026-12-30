"use client";

import {
  Bot,
  ChevronRight,
  LoaderCircle,
  SendHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import { SpecsList } from "@/components/editor/specs-panel";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useAiChat } from "@/hooks/useAiChat";
import { useAiStatus } from "@/hooks/useAiStatus";
import { useDesignRun } from "@/hooks/useDesignRun";
import { useSpecRun } from "@/hooks/useSpecRun";
import { cn } from "@/lib/utils";

// Colour tokens: the spec's names map onto the existing palette —
// accent -> AI accent (`ai`, `ai-text`), primary/muted text -> `copy-*`,
// brand dim -> `accent-dim`.

const STARTER_PROMPTS = [
  "Design an e-commerce backend",
  "Create a chat app architecture",
  "Build a CI/CD pipeline",
];

const TEXTAREA_MAX_HEIGHT = 160;

const timeFormat = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
});

interface AiSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const tabTriggerClass =
  "h-full flex-none grow rounded-md px-3 text-copy-muted hover:text-copy-primary data-active:border-transparent data-active:bg-ai/15 data-active:text-ai-text dark:data-active:border-transparent dark:data-active:bg-ai/15 dark:data-active:text-ai-text dark:text-copy-muted";

export function AiSidebar({ isOpen, onClose }: AiSidebarProps) {
  // Owned here so the draft survives switching tabs (TabsContent unmounts).
  const [draft, setDraft] = useState("");
  const { isThinking, statusText } = useAiStatus();

  return (
    <aside
      aria-label="AI assistant"
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={cn(
        "absolute top-20 right-3 bottom-3 z-20 flex w-80 max-w-[calc(100%-1.5rem)] flex-col overflow-hidden rounded-2xl border border-surface-border bg-base/95 backdrop-blur-md transition-transform duration-200 ease-out sm:top-3",
        isOpen ? "translate-x-0" : "translate-x-[calc(100%+1rem)]",
      )}
    >
      {/* Close handle on the left edge: reachable even if the right edge of the
          window is clipped or covered (for example in a split screen). */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Collapse AI sidebar"
        className="absolute top-1/2 left-0 z-10 flex h-14 w-5 -translate-y-1/2 items-center justify-center rounded-r-lg border border-l-0 border-surface-border bg-elevated text-copy-muted transition-colors hover:bg-subtle hover:text-copy-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-surface-border px-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ai/15 text-ai-text">
          <Bot className="h-4 w-4" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col leading-tight">
          <h2 className="truncate text-sm font-semibold text-copy-primary">
            AI Workspace
          </h2>
          <span className="truncate text-xs text-copy-muted">
            Collaborate with Ghost AI
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          aria-label="Close AI sidebar"
          className="ml-auto text-copy-muted hover:text-copy-primary"
        >
          <X className="h-4 w-4" />
        </Button>
      </header>

      <Tabs
        defaultValue="architect"
        className="min-h-0 flex-1 gap-0"
      >
        <div className="shrink-0 border-b border-surface-border p-3">
          <TabsList className="h-9 w-full bg-surface">
            <TabsTrigger value="architect" className={tabTriggerClass}>
              AI Architect
            </TabsTrigger>
            <TabsTrigger value="specs" className={tabTriggerClass}>
              Specs
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="architect" className="flex min-h-0 flex-col">
          <ArchitectTab
            draft={draft}
            onDraftChange={setDraft}
            isThinking={isThinking}
            statusText={statusText}
          />
        </TabsContent>
        <TabsContent value="specs" className="min-h-0">
          <SpecsTab />
        </TabsContent>
      </Tabs>
    </aside>
  );
}

interface ArchitectTabProps {
  draft: string;
  onDraftChange: (draft: string) => void;
  isThinking: boolean;
  statusText: string | null;
}

function ArchitectTab({
  draft,
  onDraftChange: setDraft,
  isThinking,
  statusText,
}: ArchitectTabProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const { messages, selfId, isSending, error, clearError, send, postAssistant } =
    useAiChat();
  const { start: startRun, isRunActive } = useDesignRun(postAssistant);
  // Shared presence also covers runs started by other collaborators.
  const isBusy = isRunActive || isThinking;

  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, TEXTAREA_MAX_HEIGHT)}px`;
  }, [draft]);

  useLayoutEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  const submit = useCallback(
    async (text: string) => {
      if (!text.trim() || isSending || isBusy) return;
      if (await send(text)) {
        setDraft("");
        await startRun(text.trim());
      }
    },
    [send, setDraft, isSending, isBusy, startRun],
  );

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      if (event.nativeEvent.isComposing) return;
      event.preventDefault();
      submit(draft);
    }
  }

  function applyStarter(prompt: string) {
    setDraft(prompt);
    clearError();
    textareaRef.current?.focus();
  }

  return (
    <>
      <div
        role="log"
        aria-label="AI Architect messages"
        aria-live="polite"
        className="min-h-0 flex-1 overflow-y-auto p-4"
      >
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ai/15 text-ai-text">
              <Bot className="h-6 w-6" />
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium text-copy-primary">
                Describe a system to design
              </p>
              <p className="text-xs text-copy-muted">
                Ask Ghost AI to sketch an architecture, then refine it on the
                canvas.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => applyStarter(prompt)}
                  className="rounded-full bg-subtle px-3 py-1.5 text-xs text-ai-text transition-colors hover:bg-ai/15 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {messages.map((message) => {
              const isOwn =
                message.role === "user" &&
                Boolean(selfId) &&
                message.senderId === selfId;
              return (
                <li
                  key={message.id}
                  className={cn(
                    "flex flex-col gap-1",
                    isOwn ? "items-end" : "items-start",
                  )}
                >
                  <div className="flex max-w-[85%] items-baseline gap-2 px-1 text-[11px] text-copy-muted">
                    <span className="truncate font-medium">
                      {isOwn ? "You" : message.sender}
                    </span>
                    <time dateTime={new Date(message.timestamp).toISOString()}>
                      {timeFormat.format(message.timestamp)}
                    </time>
                  </div>
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-3 py-2 text-sm break-words whitespace-pre-wrap",
                      message.role === "assistant"
                        ? "border border-surface-border bg-elevated text-copy-primary"
                        : "bg-[#62C073] text-neutral-950",
                    )}
                  >
                    {message.content}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <div ref={endRef} />
      </div>
      <div className="shrink-0 border-t border-surface-border p-3">
        {isBusy && (
          <div
            role="status"
            aria-live="polite"
            className="mb-2 flex items-center gap-2 overflow-hidden rounded-lg border border-[#62C073]/30 border-l-2 border-l-[#62C073] bg-elevated px-3 py-1.5 text-xs text-copy-primary"
          >
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#62C073] opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#62C073]" />
            </span>
            <span className="truncate">{(isThinking && statusText) || "Ghost AI is working…"}</span>
          </div>
        )}
        <div className="flex items-end gap-2">
          <Textarea
            ref={textareaRef}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              if (error) clearError();
            }}
            onKeyDown={handleKeyDown}
            rows={1}
            disabled={isBusy}
            placeholder="Describe your architecture…"
            aria-label="Message Ghost AI"
            className="max-h-40 min-h-[72px] resize-none text-sm"
          />
          <Button
            type="button"
            size="icon"
            onClick={() => submit(draft)}
            disabled={isSending || isBusy || !draft.trim()}
            aria-busy={isSending || isBusy}
            aria-label="Send message"
            className="shrink-0 bg-[#62C073] text-neutral-950 hover:bg-[#62C073]/90 disabled:opacity-40"
          >
            {isSending || isBusy ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <SendHorizontal className="h-4 w-4" />
            )}
          </Button>
        </div>
        {error && (
          <p role="alert" className="mt-2 text-xs text-destructive">
            {error}
          </p>
        )}
        <p className="mt-2 text-[11px] text-copy-faint">
          Enter to send · Shift+Enter for a new line
        </p>
      </div>
    </>
  );
}

function SpecsTab() {
  const { messages } = useAiChat();
  const [refreshKey, setRefreshKey] = useState(0);
  const { start, isRunning, error, progress } = useSpecRun(messages, () =>
    setRefreshKey((key) => key + 1),
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 p-3 pb-0">
        <Button
          type="button"
          onClick={() => void start()}
          disabled={isRunning}
          aria-busy={isRunning}
          className="w-full bg-ai text-white hover:bg-ai/90 disabled:opacity-60"
        >
          {isRunning ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {isRunning ? "Generating…" : "Generate Spec"}
        </Button>
        {progress && (
          <p role="status" className="mt-2 truncate text-xs text-copy-muted">
            {progress}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-2 text-xs text-destructive">
            {error}
          </p>
        )}
      </div>
      <div className="min-h-0 flex-1">
        <SpecsList refreshKey={refreshKey} />
      </div>
    </div>
  );
}
