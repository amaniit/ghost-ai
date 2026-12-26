import { listCollaborators } from "@/lib/collaborators";
import { prisma } from "@/lib/prisma";
import { getCurrentIdentity, getProjectForUser } from "@/lib/project-access";
import { readJson } from "@/lib/project-name";

interface Context {
  params: Promise<{ projectId: string }>;
}

function error(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

async function handle(request: Request, { params }: Context) {
  const { projectId } = await params;
  const identity = await getCurrentIdentity();
  if (!identity) return error("Unauthorized", 401);
  const project = await getProjectForUser(identity, projectId);
  if (!project) return error("Project unavailable.", 404);

  if (request.method !== "GET") {
    if (!project.isOwner)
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
    if (invite && identity.verifiedEmails.includes(email)) {
      return error("You already own this project.", 400);
    }
    await prisma.project.update({
      where: { id: projectId, ownerId: identity.userId },
      data: {
        collaborators: invite
          ? { createMany: { data: [{ email }], skipDuplicates: true } }
          : { deleteMany: { email } },
      },
      select: { id: true },
    });
  }

  return Response.json({ collaborators: await listCollaborators(projectId) });
}

export { handle as GET, handle as POST, handle as DELETE };
