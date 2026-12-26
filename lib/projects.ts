import { prisma } from "@/lib/prisma";
import type { CurrentIdentity } from "@/lib/project-access";
import type { Project } from "@/types/project";

export interface UserProjects {
  owned: Project[];
  shared: Project[];
}

/** Lists projects the user owns and projects shared with them by email. */
export async function getUserProjects({
  userId,
  verifiedEmails,
}: CurrentIdentity): Promise<UserProjects> {
  const [owned, shared] = await Promise.all([
    prisma.project.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true },
    }),
    verifiedEmails.length === 0
      ? Promise.resolve([])
      : prisma.project.findMany({
          where: {
            ownerId: { not: userId },
            collaborators: { some: { email: { in: verifiedEmails } } },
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
