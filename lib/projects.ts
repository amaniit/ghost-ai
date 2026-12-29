import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

import { collaboratorSelection } from "@/lib/collaborators";
import { prisma } from "@/lib/prisma";
import { getIdentityWithTimeout } from "@/lib/project-access";
import { retryProjectRead } from "@/lib/project-read";
import type { Project } from "@/types/project";

interface UserProjects {
  owned: Project[];
  shared: Project[];
  identityUnavailable: boolean;
}

export async function getEditorProjects(
  roomId?: string,
): Promise<UserProjects | null> {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  // A signed-in owner needs only the session ID. Never infer shared access
  // when the Clerk profile service cannot verify the user's addresses.
  const identity = await getIdentityWithTimeout().catch((error) => {
    console.warn(
      "Shared project identity lookup failed",
      error instanceof Error && error.message === "Identity timeout"
        ? "timeout"
        : "profile unavailable",
    );
    return null;
  });
  const emails = identity?.verifiedEmails ?? [];
  try {
    const projects = await retryProjectRead(() =>
      prisma.project.findMany({
        where: emails.length
          ? {
              OR: [
                { ownerId: userId },
                { collaborators: { some: { email: { in: emails } } } },
              ],
            }
          : { ownerId: userId },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          ownerId: true,
          collaborators: roomId
            ? { ...collaboratorSelection, where: { projectId: roomId } }
            : false,
        },
      }),
    );

    const owned: Project[] = [];
    const shared: Project[] = [];
    for (const { id, name, ownerId, collaborators } of projects) {
      const isOwner = ownerId === userId;
      const project: Project = { id, name, isOwner };
      if (id === roomId) project.collaborators = collaborators;
      (isOwner ? owned : shared).push(project);
    }
    return { owned, shared, identityUnavailable: !identity };
  } catch (error) {
    console.error(
      "Project list unavailable",
      error instanceof Error ? error.name : "Unknown",
    );
    return null;
  }
}
