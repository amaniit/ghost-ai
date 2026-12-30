import type { ReactNode } from "react";

import { EditorNoticeProvider } from "@/components/editor/editor-notice";
import { ProjectAccessListener } from "@/components/editor/project-access-listener";

export default function EditorLayout({ children }: { children: ReactNode }) {
  return (
    <EditorNoticeProvider>
      <ProjectAccessListener />
      {children}
    </EditorNoticeProvider>
  );
}
