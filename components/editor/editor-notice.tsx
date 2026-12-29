"use client";

import { CircleAlert, CircleCheck, X } from "lucide-react";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { Button } from "@/components/ui/button";

export interface EditorNotice {
  kind: "success" | "error";
  message: string;
}

interface NoticeProps {
  notice: EditorNotice;
  onDismiss: () => void;
}

export function Notice({ notice, onDismiss }: NoticeProps) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, notice.kind === "error" ? 8000 : 4000);
    return () => clearTimeout(timer);
  }, [notice, onDismiss]);

  return (
    <div className="sticky bottom-0 z-10 flex items-center gap-3 rounded-2xl border border-surface-border-subtle bg-surface p-3 text-sm text-copy-primary shadow-lg motion-safe:animate-in motion-safe:slide-in-from-bottom-2">
      {notice.kind === "success" ? (
        <CircleCheck
          aria-hidden
          className="size-5 shrink-0 text-state-success"
        />
      ) : (
        <CircleAlert aria-hidden className="size-5 shrink-0 text-state-error" />
      )}
      <p
        role={notice.kind === "error" ? "alert" : "status"}
        className="min-w-0 flex-1 wrap-anywhere"
      >
        {notice.message}
      </p>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Dismiss notification"
        onClick={onDismiss}
      >
        <X className="size-4" />
      </Button>
    </div>
  );
}

export function FloatingNotice({ children }: { children: ReactNode }) {
  return (
    <div className="fixed right-4 bottom-4 z-50 w-96 max-w-[calc(100vw-2rem)]">
      {children}
    </div>
  );
}

const NotifyContext = createContext<((notice: EditorNotice) => void) | null>(
  null,
);

export function EditorNoticeProvider({ children }: { children: ReactNode }) {
  const [notice, notify] = useState<EditorNotice | null>(null);
  return (
    <NotifyContext.Provider value={notify}>
      {children}
      {notice && (
        <FloatingNotice>
          <Notice notice={notice} onDismiss={() => notify(null)} />
        </FloatingNotice>
      )}
    </NotifyContext.Provider>
  );
}

export function useEditorNotify() {
  const notify = useContext(NotifyContext);
  if (!notify) throw new Error("Missing EditorNoticeProvider");
  return notify;
}
