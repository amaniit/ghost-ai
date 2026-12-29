import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import {
  DEFAULT_PROJECT_NAME,
  parseProjectId,
  parseProjectName,
} from "@/lib/project-name";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const projects = await prisma.project.findMany({
    where: { ownerId: userId },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // An empty body is allowed (name defaults); a malformed one is not.
  const text = await request.text();
  let body: unknown = {};
  if (text.trim() !== "") {
    try {
      body = JSON.parse(text);
    } catch {
      body = null;
    }
  }
  const parsed = parseProjectName(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const parsedId = parseProjectId(body);
  if (!parsedId.ok) {
    return NextResponse.json({ error: parsedId.error }, { status: 400 });
  }

  try {
    const project = await prisma.project.create({
      data: {
        // An explicit id keeps the project and its Liveblocks room aligned.
        ...(parsedId.id ? { id: parsedId.id } : {}),
        ownerId: userId,
        name: parsed.name ?? DEFAULT_PROJECT_NAME,
      },
    });
    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") {
      return NextResponse.json(
        { error: "A project with this id already exists" },
        { status: 409 },
      );
    }
    throw error;
  }
}
