import { PROJECT_NAME_PATTERN } from "@/lib/slug";

export const DEFAULT_PROJECT_NAME = "Untitled Project";
export const MAX_PROJECT_NAME_LENGTH = 100;

type NameResult =
  { ok: true; name: string | undefined } | { ok: false; error: string };

/** Reads and validates the `name` field of an unknown JSON body. Missing or blank yields `undefined`. */
export function parseProjectName(body: unknown): NameResult {
  if (body === null || typeof body !== "object") {
    return { ok: false, error: "Request body must be a JSON object" };
  }
  const raw = (body as { name?: unknown }).name;
  if (raw === undefined || raw === null) return { ok: true, name: undefined };
  if (typeof raw !== "string") {
    return { ok: false, error: "Project name must be a string" };
  }
  const name = raw.trim();
  if (name === "") return { ok: true, name: undefined };
  if (name.length > MAX_PROJECT_NAME_LENGTH) {
    return {
      ok: false,
      error: `Project name must be at most ${MAX_PROJECT_NAME_LENGTH} characters`,
    };
  }
  if (!PROJECT_NAME_PATTERN.test(name)) {
    return {
      ok: false,
      error:
        "Project name may only contain letters, numbers, hyphens and underscores",
    };
  }
  return { ok: true, name };
}

/** Parses a request body as JSON, returning `null` when it is missing or malformed. */
export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export const PROJECT_ID_PATTERN = /^[a-z0-9_-]{1,128}$/;

type IdResult =
  { ok: true; id: string | undefined } | { ok: false; error: string };

/** Reads the optional client-supplied `id` (used to align project and room IDs). */
export function parseProjectId(body: unknown): IdResult {
  const raw = (body as { id?: unknown } | null)?.id;
  if (raw === undefined || raw === null) return { ok: true, id: undefined };
  if (typeof raw !== "string" || !PROJECT_ID_PATTERN.test(raw)) {
    return { ok: false, error: "Project id is invalid" };
  }
  return { ok: true, id: raw };
}
