import { Suspense } from "react";

import { EditorHome } from "@/components/editor/editor-home";
import { EditorShell } from "@/components/editor/editor-shell";
import { ProjectsUnavailable } from "@/components/editor/projects-unavailable";
import { getEditorProjects } from "@/lib/projects";

async function EditorContent() {
  const projects = await getEditorProjects();
  if (!projects) return <ProjectsUnavailable />;
  const { owned, shared, identityUnavailable } = projects;
  if (identityUnavailable && !owned.length)
    return <ProjectsUnavailable retryIdentity />;

  return (
    <EditorShell ownedProjects={owned} sharedProjects={shared}>
      {identityUnavailable && <ProjectsUnavailable sharedOnly retryIdentity />}
      <EditorHome />
    </EditorShell>
  );
}

export default function EditorPage() {
  return (
    <Suspense
      fallback={
        <p role="status" className="m-auto text-sm text-copy-secondary">
          Loading projects…
        </p>
      }
    >
      <EditorContent />
    </Suspense>
  );
}
