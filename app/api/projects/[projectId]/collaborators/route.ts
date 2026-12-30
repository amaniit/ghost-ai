import { auth } from "@clerk/nextjs/server";

import {
  collaboratorSelection,
  enrichCollaborators,
} from "@/lib/collaborators";
import { notifyProjectsChanged } from "@/lib/notify-access-change";
import { prisma } from "@/lib/prisma";
import { getIdentityWithTimeout } from "@/lib/project-access";
import { retryProjectRead } from "@/lib/project-read";
import { readJson } from "@/lib/project-name";

interface Context {
  params: Promise<{ projectId: string }>;
}

function error(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

async function handle(request: Request, { params }: Context) {
  const { projectId } = await params;
  let stage = "session";
  try {
    const { userId } = await auth();
    if (!userId) return error("Unauthorized", 401);

    stage = "database";
    if (request.method === "GET") {
      const project = await retryProjectRead(() =>
        prisma.project.findUnique({
          where: { id: projectId },
          select: { ownerId: true, collaborators: collaboratorSelection },
        }),
      );
      if (!project) return error("Project unavailable.", 404);

      // Owners can read the email list without a Clerk Backend API round trip.
      if (project.ownerId !== userId) {
        stage = "identity";
        const identity = await getIdentityWithTimeout();
        if (
          !identity ||
          !project.collaborators.some(({ email }) =>
            identity.verifiedEmails.includes(email),
          )
        )
          return error("Project unavailable.", 404);
      }

      const profiles =
        new URL(request.url).searchParams.get("profiles") === "1";
      return Response.json({
        collaborators: profiles
          ? await enrichCollaborators(project.collaborators)
          : project.collaborators,
      });
    }

    const project = await retryProjectRead(() =>
      prisma.project.findUnique({
        where: { id: projectId },
        select: { ownerId: true },
      }),
    );
    if (!project) return error("Project unavailable.", 404);
    if (project.ownerId !== userId)
      return error("Only the owner can manage access.", 403);
    const body = await readJson(request);
    const raw =
      body && typeof body === "object" && "email" in body ? body.email : null;
    const email = typeof raw === "string" ? raw.trim().toLowerCase() : "";
    if (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)
    ) {
      return error("Enter a valid email address.", 400);
    }
    const invite = request.method === "POST";
    if (invite) {
      stage = "identity";
      const identity = await getIdentityWithTimeout();
      if (!identity) return error("Unauthorized", 401);
      if (identity.verifiedEmails.includes(email))
        return error("You already own this project.", 400);
    }
    if (request.signal.aborted) return error("Request cancelled.", 408);
    stage = "write";
    const updated = await prisma.project.update({
      where: { id: projectId, ownerId: userId },
      data: {
        collaborators: invite
          ? { createMany: { data: [{ email }], skipDuplicates: true } }
          : { deleteMany: { email } },
      },
      select: { collaborators: collaboratorSelection },
    });
    // Let the affected user's open editor refresh its project lists.
    await notifyProjectsChanged(email);
    return Response.json(updated);
  } catch (cause) {
    console.error(
      "Share request failed",
      stage,
      cause instanceof Error ? cause.name : "Unknown",
    );
    if (stage === "write")
      return error(
        "Could not confirm the change. Reopen Share to check access.",
        503,
      );
    if (stage === "database")
      return error("Could not reach the project database. Please retry.", 503);
    return error("Could not verify your account. Please retry.", 503);
  }
}

export { handle as GET, handle as POST, handle as DELETE };
