import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import {
  DEFAULT_PROJECT_NAME,
  parseProjectName,
  readJson,
} from "@/lib/project-name";

type Context = { params: Promise<{ projectId: string }> };

type OwnerCheck =
  { ok: true; userId: string } | { ok: false; response: NextResponse };

/** Resolves auth and ownership: 401 if signed out, 404 if missing, 403 if not the owner. */
async function requireOwner(projectId: string): Promise<OwnerCheck> {
  const { userId } = await auth();
  if (!userId) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { ownerId: true },
  });
  if (!project) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Project not found" },
        { status: 404 },
      ),
    };
  }
  if (project.ownerId !== userId) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }
  return { ok: true, userId };
}

export async function PATCH(request: Request, { params }: Context) {
  const { projectId } = await params;
  const check = await requireOwner(projectId);
  if (!check.ok) return check.response;

  const parsed = parseProjectName(await readJson(request));
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const project = await prisma.project.update({
    where: { id: projectId },
    data: { name: parsed.name ?? DEFAULT_PROJECT_NAME },
  });
  return NextResponse.json({ project });
}

export async function DELETE(_request: Request, { params }: Context) {
  const { projectId } = await params;
  const check = await requireOwner(projectId);
  if (!check.ok) return check.response;

  await prisma.project.delete({ where: { id: projectId } });
  return NextResponse.json({ success: true });
}
