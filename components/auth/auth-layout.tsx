import { Brain, ScrollText, Share2, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

const FEATURES: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: Brain,
    title: "AI Architecture Generation",
    description: "Describe your system, AI maps it to nodes and edges on a live canvas.",
  },
  {
    icon: Share2,
    title: "Real-time Collaboration",
    description: "Live cursors, presence indicators, and shared node editing across your team.",
  },
  {
    icon: ScrollText,
    title: "Instant Spec Generation",
    description: "Export a complete Markdown technical spec directly from the canvas graph.",
  },
];

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-base">
      <aside className="relative hidden w-1/2 flex-col justify-between overflow-hidden border-r border-surface-border bg-surface bg-[linear-gradient(135deg,var(--accent-primary-dim),transparent_55%)] p-[60px] lg:flex">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-sm font-semibold text-primary-foreground">
            G
          </span>
          <span className="text-base font-semibold text-copy-primary">
            Ghost AI
          </span>
        </div>

        <div className="max-w-xl space-y-10">
          <div className="space-y-5">
            <h1 className="text-5xl font-bold leading-[1.15] tracking-tight text-copy-primary">
              Design systems at the speed of thought.
            </h1>
            <p className="max-w-md text-lg leading-relaxed text-copy-muted">
              Describe your architecture in plain English. Ghost AI maps it to a
              shared canvas your whole team can refine in real time.
            </p>
          </div>

          <ul className="space-y-6">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent-dim text-brand">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-copy-primary">{title}</p>
                  <p className="text-sm text-copy-muted">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-copy-muted">
          © 2026 Ghost AI. All rights reserved.
        </p>
      </aside>
      <main className="flex min-h-screen w-full items-center justify-center p-6 lg:w-1/2">
        {children}
      </main>
    </div>
  );
}
