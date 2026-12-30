import { get } from "@vercel/blob";
import { NextResponse } from "next/server";

import { getCurrentIdentity, getProjectForUser } from "@/lib/project-access";
import { prisma } from "@/lib/prisma";

type Context = { params: Promise<{ projectId: string; specId: string }> };

function json(body: unknown, status: number) {
  return NextResponse.json(body, { status });
}

export async function GET(_request: Request, { params }: Context) {
  const { projectId, specId } = await params;

  const identity = await getCurrentIdentity();
  if (!identity) return json({ error: "Unauthorized" }, 401);

  const project = await getProjectForUser(identity, projectId);
  if (!project) {
    const exists = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true },
    });
    return exists
      ? json({ error: "Forbidden" }, 403)
      : json({ error: "Project not found" }, 404);
  }

  // Matching on both IDs ensures the spec belongs to this project.
  const spec = await prisma.projectSpec.findFirst({
    where: { id: specId, projectId },
    select: { filePath: true },
  });
  if (!spec) return json({ error: "Spec not found" }, 404);

  try {
    const result = await get(spec.filePath, { access: "private", useCache: false });
    if (!result || result.statusCode !== 200) {
      return json({ error: "Spec file not found" }, 404);
    }
    const safeName = project.name.replace(/[^A-Za-z0-9_-]/g, "") || "project";
    return new Response(result.stream, {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Disposition": `attachment; filename="${safeName}-spec.md"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Spec download failed", error);
    return json({ error: "Could not download spec" }, 500);
  }
}
