import { clerkClient } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";
import type { Collaborator } from "@/types/project";

export async function listCollaborators(
  projectId: string,
): Promise<Collaborator[]> {
  const rows = await prisma.projectCollaborator.findMany({
    where: { projectId },
    select: { email: true },
    orderBy: { createdAt: "asc" },
  });
  if (!rows.length) return [];

  const profiles = new Map<string, Collaborator>();
  try {
    const { users } = await clerkClient();
    for (let i = 0; i < rows.length; i += 50) {
      const emails = rows.slice(i, i + 50).map(({ email }) => email);
      const { data } = await users.getUserList({
        emailAddress: emails,
        limit: emails.length,
      });
      for (const user of data) {
        for (const address of user.emailAddresses) {
          if (address.verification?.status !== "verified") continue;
          const email = address.emailAddress.toLowerCase();
          if (emails.includes(email)) {
            profiles.set(email, {
              email,
              name: user.fullName || user.username || undefined,
              imageUrl: user.imageUrl,
            });
          }
        }
      }
    }
  } catch {
    // Profile enrichment is optional even when Clerk is unavailable.
    console.warn("Could not load collaborator profiles from Clerk.");
  }
  return rows.map((row) => profiles.get(row.email) ?? row);
}
