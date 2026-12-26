import { currentUser } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";
import type { Project } from "@/types/project";

export interface UserProjects {
  owned: Project[];
  shared: Project[];
}

/** Lists projects the user owns and projects shared with them by email. */
export async function getUserProjects(userId: string): Promise<UserProjects> {
  const user = await currentUser();
  const emails = (user?.emailAddresses ?? []).map((e) =>
    e.emailAddress.toLowerCase(),
  );

  const [owned, shared] = await Promise.all([
    prisma.project.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true },
    }),
    emails.length === 0
      ? Promise.resolve([])
      : prisma.project.findMany({
          where: {
            ownerId: { not: userId },
            collaborators: { some: { email: { in: emails } } },
          },
          orderBy: { createdAt: "desc" },
          select: { id: true, name: true },
        }),
  ]);

  return {
    owned: owned.map((p) => ({ ...p, isOwner: true })),
    shared: shared.map((p) => ({ ...p, isOwner: false })),
  };
}

/** Returns the project if the user owns it or is a collaborator, else `null`. */
export async function getAccessibleProject(
  userId: string,
  projectId: string,
): Promise<Project | null> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true, name: true, ownerId: true },
  });
  if (!project) return null;
  if (project.ownerId === userId) {
    return { id: project.id, name: project.name, isOwner: true };
  }

  const user = await currentUser();
  const emails = (user?.emailAddresses ?? []).map((e) =>
    e.emailAddress.toLowerCase(),
  );
  const collaborator = await prisma.projectCollaborator.findFirst({
    where: { projectId, email: { in: emails } },
    select: { id: true },
  });
  return collaborator
    ? { id: project.id, name: project.name, isOwner: false }
    : null;
}
