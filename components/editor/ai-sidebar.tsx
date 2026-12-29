"use client";

import {
  Bot,
  Download,
  FileText,
  SendHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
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

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface AiSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const tabTriggerClass =
  "h-full flex-none grow rounded-md px-3 text-copy-muted hover:text-copy-primary data-active:border-transparent data-active:bg-ai/15 data-active:text-ai-text dark:data-active:border-transparent dark:data-active:bg-ai/15 dark:data-active:text-ai-text dark:text-copy-muted";

export function AiSidebar({ isOpen, onClose }: AiSidebarProps) {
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
          <ArchitectTab />
        </TabsContent>
        <TabsContent value="specs" className="min-h-0 overflow-y-auto">
          <SpecsTab />
        </TabsContent>
      </Tabs>
    </aside>
  );
}

function ArchitectTab() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, TEXTAREA_MAX_HEIGHT)}px`;
  }, [draft]);

  useLayoutEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  const submit = useCallback((text: string) => {
    const content = text.trim();
    if (!content) return;
    setMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: "user", content },
    ]);
    setDraft("");
  }, []);

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      if (event.nativeEvent.isComposing) return;
      event.preventDefault();
      submit(draft);
    }
  }

  function applyStarter(prompt: string) {
    setDraft(prompt);
    textareaRef.current?.focus();
  }

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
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
            {messages.map((message) => (
              <li
                key={message.id}
                className={cn(
                  "flex",
                  message.role === "user" ? "justify-end" : "justify-start",
                )}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-3 py-2 text-sm break-words whitespace-pre-wrap",
                    message.role === "user"
                      ? "border-2 border-brand/50 bg-accent-dim text-copy-primary"
                      : "border border-surface-border bg-elevated text-ai-text",
                  )}
                >
                  {message.content}
                </div>
              </li>
            ))}
          </ul>
        )}
        <div ref={endRef} />
      </div>
      <div className="shrink-0 border-t border-surface-border p-3">
        <div className="flex items-end gap-2">
          <Textarea
            ref={textareaRef}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            placeholder="Describe your architecture…"
            aria-label="Message Ghost AI"
            className="max-h-40 min-h-[72px] resize-none text-sm"
          />
          <Button
            type="button"
            size="icon"
            onClick={() => submit(draft)}
            disabled={!draft.trim()}
            aria-label="Send message"
            className="shrink-0 bg-ai text-white hover:bg-ai/90 disabled:opacity-40"
          >
            <SendHorizontal className="h-4 w-4" />
          </Button>
        </div>
        <p className="mt-2 text-[11px] text-copy-faint">
          Enter to send · Shift+Enter for a new line
        </p>
      </div>
    </>
  );
}

function SpecsTab() {
  return (
    <div className="flex flex-col gap-4 p-4">
      <Button
        type="button"
        className="w-full bg-ai text-white hover:bg-ai/90"
      >
        <Sparkles className="h-4 w-4" />
        Generate Spec
      </Button>
      <div className="flex flex-col gap-3 rounded-2xl border border-surface-border bg-elevated p-3">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ai/15 text-ai-text">
            <FileText className="h-4 w-4" />
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <h3 className="text-sm font-medium text-copy-primary">
              E-commerce backend spec
            </h3>
            <p className="text-xs text-copy-muted">
              Services, data stores and queues for catalog, cart, orders and
              payments, with the main request flows.
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled
          className="self-end"
        >
          <Download className="h-3.5 w-3.5" />
          Download
        </Button>
      </div>
    </div>
  );
}
