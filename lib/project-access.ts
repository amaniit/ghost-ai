import { auth, currentUser } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";
import type { Project } from "@/types/project";

export interface CurrentIdentity {
  userId: string;
  /** Primary email, lowercased; `null` if the user has none. */
  email: string | null;
}

/** Returns the signed-in Clerk user's id and primary email, or `null` if signed out. */
export async function getCurrentIdentity(): Promise<CurrentIdentity | null> {
  const { userId } = await auth();
  if (!userId) return null;

  const user = await currentUser();
  const primary =
    user?.emailAddresses.find((e) => e.id === user.primaryEmailAddressId) ??
    user?.emailAddresses[0];

  return { userId, email: primary?.emailAddress.toLowerCase() ?? null };
}

/**
 * Returns the project if the identity owns it or is a collaborator on it.
 * Returns `null` when the project does not exist or access is not granted.
 */
export async function getProjectForUser(
  identity: CurrentIdentity,
  projectId: string,
): Promise<Project | null> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true, name: true, ownerId: true },
  });
  if (!project) return null;

  if (project.ownerId === identity.userId) {
    return { id: project.id, name: project.name, isOwner: true };
  }
  if (!identity.email) return null;

  const collaborator = await prisma.projectCollaborator.findFirst({
    where: { projectId, email: identity.email },
    select: { id: true },
  });
  return collaborator
    ? { id: project.id, name: project.name, isOwner: false }
    : null;
}
