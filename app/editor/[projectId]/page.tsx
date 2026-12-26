import { auth } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { EditorShell } from "@/components/editor/editor-shell";
import { getAccessibleProject, getUserProjects } from "@/lib/projects";

interface WorkspacePageProps {
  params: Promise<{ projectId: string }>;
}

async function WorkspaceContent({ params }: WorkspacePageProps) {
  const { projectId } = await params;
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const project = await getAccessibleProject(userId, projectId);
  if (!project) notFound();

  const { owned, shared } = await getUserProjects(userId);

  return (
    <EditorShell ownedProjects={owned} sharedProjects={shared}>
      <div className="flex h-full items-center justify-center px-6 text-center">
        <h1 className="text-xl font-semibold text-copy-primary">
          {project.name}
        </h1>
      </div>
    </EditorShell>
  );
}

export default function WorkspacePage({ params }: WorkspacePageProps) {
  return (
    <Suspense fallback={null}>
      <WorkspaceContent params={params} />
    </Suspense>
  );
}
