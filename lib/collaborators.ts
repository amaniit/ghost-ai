import { clerkClient } from "@clerk/nextjs/server";

import type { Collaborator } from "@/types/project";

export const collaboratorSelection = {
  select: { email: true },
  orderBy: { createdAt: "asc" },
} as const;

export async function enrichCollaborators(
  rows: Collaborator[],
): Promise<Collaborator[]> {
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
