import type { ReactNode } from "react";

import { EditorNoticeProvider } from "@/components/editor/editor-notice";

export default function EditorLayout({ children }: { children: ReactNode }) {
  return <EditorNoticeProvider>{children}</EditorNoticeProvider>;
}
