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
