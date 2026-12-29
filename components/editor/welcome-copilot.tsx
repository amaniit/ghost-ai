import { Bot, Sparkles } from "lucide-react";

export function WelcomeCopilot() {
  return (
    <aside aria-label="AI Copilot" className="absolute inset-y-3 right-3 z-20 flex w-[21rem] max-w-[calc(100%-1.5rem)] flex-col overflow-y-auto rounded-3xl border border-surface-border bg-surface">
      <div className="flex items-center justify-between border-b border-surface-border px-5 py-4">
        <div>
          <h2 className="text-sm font-medium">AI Copilot</h2>
          <p className="text-xs text-copy-muted">Placeholder panel</p>
        </div>
        <Sparkles className="size-4 text-ai-text" />
      </div>
      <div className="flex flex-1 flex-col justify-between gap-5 p-5">
        <div className="flex items-center gap-3 rounded-[1.25rem] border border-surface-border bg-elevated p-4">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ai/15 text-ai-text">
            <Bot className="size-4" />
          </div>
          <div>
            <h3 className="text-sm font-medium">Chat surface pending</h3>
            <p className="text-xs leading-relaxed text-copy-muted">
              The toggle is wired. Messaging and generation are intentionally out of scope here.
            </p>
          </div>
        </div>
        <div className="rounded-[1.25rem] border border-dashed border-surface-border bg-base p-4 text-copy-muted">
          <h3 className="text-xs font-medium tracking-[0.2em] uppercase">Future hooks</h3>
          <p className="mt-2 text-sm leading-6">
            Prompt composer, run status, and architecture guidance will attach to this sidebar.
          </p>
        </div>
      </div>
    </aside>
  );
}
