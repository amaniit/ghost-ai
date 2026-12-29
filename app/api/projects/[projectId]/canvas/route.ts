import { get, put } from "@vercel/blob";
import { NextResponse } from "next/server";

import { getCurrentIdentity, getProjectForUser } from "@/lib/project-access";
import { prisma } from "@/lib/prisma";
import { readJson } from "@/lib/project-name";

type Context = { params: Promise<{ projectId: string }> };

const MAX_CANVAS_BYTES = 4 * 1024 * 1024;

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status });
}

/** 401 if signed out, 404 if the project is missing or not shared with the user. */
async function authorize(projectId: string) {
  const identity = await getCurrentIdentity();
  if (!identity) return { ok: false as const, response: json({ error: "Unauthorized" }, 401) };
  const project = await getProjectForUser(identity, projectId);
  if (!project) return { ok: false as const, response: json({ error: "Project not found" }, 404) };
  return { ok: true as const };
}

function parseCanvas(body: unknown) {
  if (typeof body !== "object" || body === null) return null;
  const { nodes, edges } = body as Record<string, unknown>;
  if (!Array.isArray(nodes) || !Array.isArray(edges)) return null;
  return { nodes, edges };
}

export async function PUT(request: Request, { params }: Context) {
  const { projectId } = await params;
  const check = await authorize(projectId);
  if (!check.ok) return check.response;

  const canvas = parseCanvas(await readJson(request));
  if (!canvas) {
    return json({ error: "Body must include nodes and edges arrays" }, 400);
  }
  const payload = JSON.stringify(canvas);
  if (Buffer.byteLength(payload) > MAX_CANVAS_BYTES) {
    return json({ error: "Canvas is too large to save" }, 413);
  }

  try {
    const blob = await put(`canvas/${projectId}.json`, payload, {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    await prisma.project.update({
      where: { id: projectId },
      data: { canvasJsonPath: blob.url },
    });
    return json({ url: blob.url });
  } catch (error) {
    console.error("Canvas save failed", error);
    return json({ error: "Could not save canvas" }, 500);
  }
}

export async function GET(_request: Request, { params }: Context) {
  const { projectId } = await params;
  const check = await authorize(projectId);
  if (!check.ok) return check.response;

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { canvasJsonPath: true },
  });
  if (!project?.canvasJsonPath) return json({ canvas: null });

  try {
    const result = await get(project.canvasJsonPath, {
      access: "private",
      useCache: false,
    });
    // A missing blob behaves like a project that was never saved.
    if (!result || result.statusCode !== 200) return json({ canvas: null });
    const canvas = parseCanvas(await new Response(result.stream).json());
    if (!canvas) return json({ error: "Saved canvas is invalid" }, 500);
    return json({ canvas });
  } catch (error) {
    console.error("Canvas load failed", error);
    return json({ error: "Could not load canvas" }, 500);
  }
}
