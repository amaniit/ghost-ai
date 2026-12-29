import { Suspense } from "react";

import { AccessDenied } from "@/components/editor/access-denied";
import { WorkspaceShell } from "@/components/editor/workspace-shell";
import { ProjectsUnavailable } from "@/components/editor/projects-unavailable";
import { getEditorProjects } from "@/lib/projects";

interface WorkspacePageProps {
  params: Promise<{ roomId: string }>;
}

async function WorkspaceContent({ params }: WorkspacePageProps) {
  const { roomId } = await params;

  const projects = await getEditorProjects(roomId);
  if (!projects) return <ProjectsUnavailable />;
  const { owned, shared, identityUnavailable } = projects;
  const project =
    owned.find((p) => p.id === roomId) ?? shared.find((p) => p.id === roomId);
  if (!project)
    return identityUnavailable ? (
      <ProjectsUnavailable retryIdentity />
    ) : (
      <AccessDenied />
    );

  return (
    <WorkspaceShell
      project={project}
      ownedProjects={owned}
      sharedProjects={shared}
    />
  );
}

export default function WorkspacePage({ params }: WorkspacePageProps) {
  return (
    <Suspense
      fallback={
        <p role="status" className="m-auto text-sm text-copy-secondary">
          Loading projects…
        </p>
      }
    >
      <WorkspaceContent params={params} />
    </Suspense>
  );
}
