import { tasks } from "@trigger.dev/sdk";
import { NextResponse } from "next/server";

import { getCurrentIdentity, getProjectForUser } from "@/lib/project-access";
import { prisma } from "@/lib/prisma";
import { readJson } from "@/lib/project-name";
import type { generateSpec } from "@/trigger/generate-spec";
import { specRequestSchema } from "@/types/tasks";

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status });
}

export async function POST(request: Request) {
  const identity = await getCurrentIdentity();
  if (!identity) return json({ error: "Unauthorized" }, 401);

  const parsed = specRequestSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return json({ error: "Body must include roomId and an optional chatHistory" }, 400);
  }
  const { roomId, chatHistory } = parsed.data;

  // The room ID is the project ID; access is derived from the signed-in user.
  const project = await getProjectForUser(identity, roomId);
  if (!project) return json({ error: "Project not found" }, 404);

  try {
    const handle = await tasks.trigger<typeof generateSpec>("generate-spec", {
      projectId: project.id,
      roomId,
      chatHistory,
    });
    await prisma.taskRun.create({
      data: { runId: handle.id, projectId: project.id, userId: identity.userId },
    });
    return json({ runId: handle.id });
  } catch (error) {
    console.error("Failed to start spec run", error);
    return json({ error: "Could not start the spec generation" }, 500);
  }
}
