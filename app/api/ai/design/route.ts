import { tasks } from "@trigger.dev/sdk";
import { NextResponse } from "next/server";

import { getCurrentIdentity, getProjectForUser } from "@/lib/project-access";
import { prisma } from "@/lib/prisma";
import { readJson } from "@/lib/project-name";
import type { designAgent } from "@/trigger/design-agent";

const MAX_PROMPT_LENGTH = 4000;

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status });
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  const identity = await getCurrentIdentity();
  if (!identity) return json({ error: "Unauthorized" }, 401);

  const body = await readJson(request);
  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const prompt = text(record.prompt);
  const roomId = text(record.roomId);
  const projectId = text(record.projectId);

  if (!prompt || prompt.length > MAX_PROMPT_LENGTH || !roomId || !projectId) {
    return json(
      { error: `Body must include prompt (max ${MAX_PROMPT_LENGTH} characters), roomId and projectId` },
      400,
    );
  }

  const project = await getProjectForUser(identity, projectId);
  if (!project) return json({ error: "Project not found" }, 404);

  try {
    const handle = await tasks.trigger<typeof designAgent>("design-agent", { prompt, roomId });
    await prisma.taskRun.create({
      data: { runId: handle.id, projectId, userId: identity.userId },
    });
    return json({ runId: handle.id });
  } catch (error) {
    console.error("Failed to start design run", error);
    return json({ error: "Could not start the design run" }, 500);
  }
}
