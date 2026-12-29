/** Characters allowed in a project name: letters, numbers, underscore, hyphen. */
export const PROJECT_NAME_PATTERN = /^[A-Za-z0-9_-]+$/;

/** Removes every character that is not allowed in a project name. */
export function sanitizeProjectName(name: string): string {
  return name.replace(/[^A-Za-z0-9_-]/g, "");
}

/** Converts a project name into a URL-friendly slug. */
export function slugify(name: string): string {
  return sanitizeProjectName(name).toLowerCase();
}

const SUFFIX_LENGTH = 6;
const SUFFIX_ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";

/** Generates a short random lowercase alphanumeric suffix. */
export function generateSuffix(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(SUFFIX_LENGTH));
  return Array.from(
    bytes,
    (b) => SUFFIX_ALPHABET[b % SUFFIX_ALPHABET.length],
  ).join("");
}

/** Builds a room / project ID from a project name and a unique suffix. */
export function buildRoomId(name: string, suffix: string): string {
  return `${slugify(name) || "project"}-${suffix}`;
}
