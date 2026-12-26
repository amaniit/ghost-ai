# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes. Each feature spec is one phase (phase N = spec `0N-...`); update Current Phase whenever a feature starts or completes.

## Current Phase

- Phase 5: Prisma (`05-prisma.md`) — complete. Each feature spec is one phase.

## Current Goal

- Feature 05 (`05-prisma.md`) is complete. Waiting on the next feature spec.

## Completed

- Phase 1 — 01-design-system: shadcn/ui configured (base-nova, Tailwind v4); Button, Card, Dialog, Input, Tabs, Textarea, ScrollArea added; lucide-react installed; `cn()` in `lib/utils.ts`; dark-only tokens in `globals.css`. Verified: tsc, eslint, `next build` pass.
- Phase 2 — 02-editor: `EditorNavbar` (fixed h-14, left/center/right, PanelLeftOpen/Close toggle), `ProjectSidebar` (floating overlay, slides from left, `isOpen` prop, My Project/Shared tabs with empty states, full-width New Project button), `EditorDialog` pattern (title, description, footer; no real dialogs yet). Verified: tsc, eslint pass.
- Phase 3 — 03-auth: `ClerkProvider` in root layout with `dark` theme + CSS-variable overrides (`lib/clerk-appearance.ts`); sign-in/sign-up pages (`app/(auth)/`) with two-panel `AuthLayout` (form only on small screens); `proxy.ts` protects all routes except sign-in/sign-up (from `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `_SIGN_UP_URL`, falling back to `/sign-in` and `/sign-up`); `/` redirects to `/editor` or `/sign-in`; `/editor` route renders `EditorShell`; `UserButton` in navbar right section; `@clerk/ui` installed. Verified: `npm run build` passes.
- Phase 4 — 04-project-dialogs: `/editor` home (heading, description, New Project button); Create (live slug preview), Rename (prefilled, autofocus, Enter submits), Delete (destructive confirm) dialogs in `components/editor/project-dialogs.tsx`; `useProjectDialogs` hook (dialog/form/loading state, mock projects in `lib/mock-projects.ts`) shared via `ProjectDialogsProvider` context; sidebar lists projects with rename/delete actions for owned projects only; mobile backdrop scrim closes sidebar. Verified: tsc, eslint pass.
- Phase 5 — 05-prisma: `prisma/models/project.prisma` with `Project` (ownerId, name, description?, `ProjectStatus` DRAFT/ARCHIVED, canvasJsonPath?, timestamps, indexes on ownerId and createdAt) and `ProjectCollaborator` (cascade delete, email, createdAt, unique projectId+email, indexes on email and projectId+createdAt); `lib/prisma.ts` cached singleton (Accelerate for `prisma+postgres://` URLs, otherwise `@prisma/adapter-pg`; cached on `globalThis` outside production); migration `20261226175539_init` applied; client generated to `app/generate/prisma` (gitignored). Added `@prisma/extension-accelerate` (needed for the Accelerate branch). Verified: migrate, generate, tsc, eslint, `npm run build` pass.

## In Progress

- None.

## Next Up

- Add the next planned feature unit here.

## Open Questions

- None.

## Architecture Decisions

- shadcn registry emits `import { cn } from "cn"`; `tsconfig.json` path alias `cn` -> `lib/utils.ts` resolves it (clsx + tailwind-merge) so `components/ui/*` stay unmodified.
- Dark only: `dark` class on `<html>`; shadcn tokens in `globals.css` map onto the project palette from `context/ui-context.md`.

## Session Notes

- Prisma config file is `prisma7.config.ts` (not the default name), so run CLI commands with `--config prisma7.config.ts`, e.g. `npx prisma migrate dev --config prisma7.config.ts`.

- Cache Components is enabled: `auth()` and Clerk components (`SignIn`, `SignUp`) must be wrapped in `<Suspense>` or the build fails.

- `globals.css` had no dark theme at the start of this feature (only the Tailwind import), so tokens were built from `context/ui-context.md`.
