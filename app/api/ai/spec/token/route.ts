import { auth } from "@trigger.dev/sdk";
import { NextResponse } from "next/server";

import { getCurrentIdentity } from "@/lib/project-access";
import { prisma } from "@/lib/prisma";
import { readJson } from "@/lib/project-name";

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status });
}

export async function POST(request: Request) {
  const identity = await getCurrentIdentity();
  if (!identity) return json({ error: "Unauthorized" }, 401);

  const body = await readJson(request);
  const runId =
    body && typeof body === "object" && typeof (body as { runId?: unknown }).runId === "string"
      ? (body as { runId: string }).runId.trim()
      : "";
  if (!runId) return json({ error: "Body must include runId" }, 400);

  const taskRun = await prisma.taskRun.findUnique({ where: { runId } });
  if (!taskRun || taskRun.userId !== identity.userId) {
    return json({ error: "Run not found" }, 404);
  }

  try {
    const token = await auth.createPublicToken({
      scopes: { read: { runs: [runId] } },
      expirationTime: "1h",
    });
    return json({ token });
  } catch (error) {
    console.error("Failed to create run token", error);
    return json({ error: "Could not create a token" }, 500);
  }
}
