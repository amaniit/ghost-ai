# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- Phase 1: Foundation

## Current Goal

- Feature 07 (`07-wire-editor-home.md`) is complete. Waiting on the next feature spec.

## Completed

- 01-design-system: shadcn/ui configured (base-nova, Tailwind v4); Button, Card, Dialog, Input, Tabs, Textarea, ScrollArea added; lucide-react installed; `cn()` in `lib/utils.ts`; dark-only tokens in `globals.css`. Verified: tsc, eslint, `next build` pass.
- 02-editor: `EditorNavbar` (fixed h-14, left/center/right, PanelLeftOpen/Close toggle), `ProjectSidebar` (floating overlay, slides from left, `isOpen` prop, My Project/Shared tabs with empty states, full-width New Project button), `EditorDialog` pattern (title, description, footer; no real dialogs yet). Verified: tsc, eslint pass.
- 03-auth: `ClerkProvider` in root layout with `dark` theme + CSS-variable overrides (`lib/clerk-appearance.ts`); sign-in/sign-up pages (`app/(auth)/`) with two-panel `AuthLayout` (form only on small screens); `proxy.ts` protects all routes except sign-in/sign-up (from `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `_SIGN_UP_URL`, falling back to `/sign-in` and `/sign-up`); `/` redirects to `/editor` or `/sign-in`; `/editor` route renders `EditorShell`; `UserButton` in navbar right section; `@clerk/ui` installed. Verified: `npm run build` passes.
- 04-project-dialogs: `/editor` home (heading, description, New Project button); Create (live slug preview), Rename (prefilled, autofocus, Enter submits), Delete (destructive confirm) dialogs in `components/editor/project-dialogs.tsx`; `useProjectDialogs` hook (dialog/form/loading state, mock projects in `lib/mock-projects.ts`) shared via `ProjectDialogsProvider` context; sidebar lists projects with rename/delete actions for owned projects only; mobile backdrop scrim closes sidebar. Verified: tsc, eslint pass.
- Phase 5 — 05-project-apis (backend only): `GET/POST /api/projects` (`app/api/projects/route.ts`) and `PATCH/DELETE /api/projects/[projectId]` (`app/api/projects/[projectId]/route.ts`). Clerk `userId` is `ownerId`; project IDs come from the schema's `cuid()`. Missing/blank name defaults to `Untitled Project`; provided names are trimmed and validated (letters, numbers, `-`, `_`, max 100) via `lib/project-name.ts`. Responses: 401 unauthenticated, 404 unknown project, 403 non-owner rename/delete, 400 invalid input. `lib/prisma.ts` now annotates `createPrismaClient(): PrismaClient` (the Accelerate/adapter union made query methods uncallable). Verified: tsc, eslint, `npm run build` pass; endpoints not exercised against a live session.
- 07-wire-editor-home: `/editor` is a server component (`auth()` inside `<Suspense>`) that loads owned + shared projects via the new `lib/projects.ts` (`getUserProjects`; shared = projects where one of the user's Clerk emails is a collaborator) and passes both lists to `EditorShell` -> `ProjectSidebar` (no client-side initial fetch). `useProjectDialogs` now calls the API: create generates a 6-char suffix on open, room ID = `slug-suffix` (shown as "Room ID" preview), `POST /api/projects` with `{ id: roomId, name }`, then `router.push('/editor/<roomId>')`; rename -> `PATCH` + `router.refresh()`; delete -> `DELETE`, redirect to `/editor` if on `/editor/<id>`, else refresh. API errors show inline in the dialogs. `POST /api/projects` now accepts an optional `id` (`parseProjectId` in `lib/project-name.ts`; 400 invalid, 409 duplicate) so project ID and Liveblocks room ID stay aligned. Removed `lib/mock-projects.ts`. Follow-up fixes: Create dialog preview shows only the typed slug (suffix appended silently on submit); added placeholder workspace page `app/editor/[projectId]/page.tsx` (owner/collaborator check via `getAccessibleProject`, else 404) and sidebar items now link to it. Canvas itself still to build. Verified: tsc, eslint, `npm run build` pass; not exercised against a live session.

## In Progress

- None.

## Next Up

- Add the next planned feature unit here.

## Open Questions

- None.

## Architecture Decisions

- shadcn registry emits `import { cn } from "cn"`; `tsconfig.json` path alias `cn` -> `lib/utils.ts` resolves it (clsx + tailwind-merge) so `components/ui/*` stay unmodified.
- Dark only: `dark` class on `<html>`; shadcn tokens in `globals.css` map onto the project palette from `context/ui-context.md`.

git ## Session Notes

- Cache Components is enabled: `auth()` and Clerk components (`SignIn`, `SignUp`) must be wrapped in `<Suspense>` or the build fails.

- `globals.css` had no dark theme at the start of this feature (only the Tailwind import), so tokens were built from `context/ui-context.md`.
