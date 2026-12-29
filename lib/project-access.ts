import { auth, currentUser } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";
import type { Project } from "@/types/project";

export interface CurrentIdentity {
  userId: string;
  verifiedEmails: string[];
  name: string;
  avatar: string;
}

// Allow cold Clerk connections to finish before falling back to owner-only access.
export async function getIdentityWithTimeout() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      getCurrentIdentity(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("Identity timeout")), 10_000);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

/** Returns the signed-in Clerk user's ID and verified addresses, or `null` if signed out. */
export async function getCurrentIdentity(): Promise<CurrentIdentity | null> {
  const { userId } = await auth();
  if (!userId) return null;

  const user = await currentUser();
  const verifiedEmails = (user?.emailAddresses ?? [])
    .filter((address) => address.verification?.status === "verified")
    .map((address) => address.emailAddress.toLowerCase());

  return {
    userId,
    verifiedEmails,
    name: user?.fullName || user?.username || "User",
    avatar: user?.imageUrl ?? "",
  };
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
  if (!identity.verifiedEmails.length) return null;

  const collaborator = await prisma.projectCollaborator.findFirst({
    where: { projectId, email: { in: identity.verifiedEmails } },
    select: { id: true },
  });
  return collaborator
    ? { id: project.id, name: project.name, isOwner: false }
    : null;
}
