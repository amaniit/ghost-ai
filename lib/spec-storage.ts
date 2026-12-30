import { del, put } from "@vercel/blob";
import { randomUUID } from "node:crypto";

import { prisma } from "./prisma";

/**
 * Uploads Markdown to Vercel Blob at `specs/{projectId}/{specId}.md` and stores
 * only the metadata (project link and blob URL) in Prisma.
 */
export async function saveProjectSpec(projectId: string, content: string) {
  const specId = randomUUID();
  const blob = await put(`specs/${projectId}/${specId}.md`, content, {
    access: "private",
    contentType: "text/markdown; charset=utf-8",
    addRandomSuffix: false,
  });

  try {
    const spec = await prisma.projectSpec.create({
      data: { id: specId, projectId, filePath: blob.url },
      select: { id: true, filePath: true, createdAt: true },
    });
    return spec;
  } catch (error) {
    // Do not leave an unreferenced blob behind.
    await del(blob.url).catch(() => undefined);
    throw error;
  }
}
