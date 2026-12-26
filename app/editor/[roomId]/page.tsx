import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AccessDenied } from "@/components/editor/access-denied";
import { WorkspaceShell } from "@/components/editor/workspace-shell";
import { getCurrentIdentity, getProjectForUser } from "@/lib/project-access";
import { getUserProjects } from "@/lib/projects";

interface WorkspacePageProps {
  params: Promise<{ roomId: string }>;
}

async function WorkspaceContent({ params }: WorkspacePageProps) {
  const { roomId } = await params;

  const identity = await getCurrentIdentity();
  if (!identity) redirect("/sign-in");

  const project = await getProjectForUser(identity, roomId);
  if (!project) return <AccessDenied />;

  const { owned, shared } = await getUserProjects(identity.userId);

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
    <Suspense fallback={null}>
      <WorkspaceContent params={params} />
    </Suspense>
  );
}
