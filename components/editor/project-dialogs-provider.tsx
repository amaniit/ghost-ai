"use client";

import { createContext, useContext, type ReactNode } from "react";

import { ProjectDialogs } from "@/components/editor/project-dialogs";
import {
  useProjectDialogs,
  type ProjectDialogsApi,
} from "@/hooks/use-project-dialogs";

const ProjectDialogsContext = createContext<ProjectDialogsApi | null>(null);

export function ProjectDialogsProvider({ children }: { children: ReactNode }) {
  const api = useProjectDialogs();
  return (
    <ProjectDialogsContext.Provider value={api}>
      {children}
      <ProjectDialogs />
    </ProjectDialogsContext.Provider>
  );
}

export function useProjectDialogsContext(): ProjectDialogsApi {
  const ctx = useContext(ProjectDialogsContext);
  if (!ctx) {
    throw new Error(
      "useProjectDialogsContext must be used within ProjectDialogsProvider",
    );
  }
  return ctx;
}
