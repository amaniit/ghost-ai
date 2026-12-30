import { NextResponse } from "next/server";

import { getCurrentIdentity, getProjectForUser } from "@/lib/project-access";
import { prisma } from "@/lib/prisma";

type Context = { params: Promise<{ projectId: string }> };

function json(body: unknown, status: number) {
  return NextResponse.json(body, { status });
}

/** Lists spec metadata only. Content comes from the download endpoint. */
export async function GET(_request: Request, { params }: Context) {
  const { projectId } = await params;

  const identity = await getCurrentIdentity();
  if (!identity) return json({ error: "Unauthorized" }, 401);

  const project = await getProjectForUser(identity, projectId);
  if (!project) return json({ error: "Project not found" }, 404);

  const rows = await prisma.projectSpec.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
    select: { id: true, filePath: true, createdAt: true },
  });

  // Blob URLs are never returned; the filename is the last path segment.
  const specs = rows.map((row) => ({
    id: row.id,
    createdAt: row.createdAt.toISOString(),
    filename: row.filePath.split("/").pop() || `${row.id}.md`,
  }));
  return json({ specs }, 200);
}
