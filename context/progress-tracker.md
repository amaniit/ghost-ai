# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- Phase 1: Foundation

## Current Goal

- Feature 04 (`04-project-dialogs.md`) is complete. Waiting on the next feature spec.

## Completed

- 01-design-system: shadcn/ui configured (base-nova, Tailwind v4); Button, Card, Dialog, Input, Tabs, Textarea, ScrollArea added; lucide-react installed; `cn()` in `lib/utils.ts`; dark-only tokens in `globals.css`. Verified: tsc, eslint, `next build` pass.
- 02-editor: `EditorNavbar` (fixed h-14, left/center/right, PanelLeftOpen/Close toggle), `ProjectSidebar` (floating overlay, slides from left, `isOpen` prop, My Project/Shared tabs with empty states, full-width New Project button), `EditorDialog` pattern (title, description, footer; no real dialogs yet). Verified: tsc, eslint pass.
- 03-auth: `ClerkProvider` in root layout with `dark` theme + CSS-variable overrides (`lib/clerk-appearance.ts`); sign-in/sign-up pages (`app/(auth)/`) with two-panel `AuthLayout` (form only on small screens); `proxy.ts` protects all routes except sign-in/sign-up (from `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `_SIGN_UP_URL`, falling back to `/sign-in` and `/sign-up`); `/` redirects to `/editor` or `/sign-in`; `/editor` route renders `EditorShell`; `UserButton` in navbar right section; `@clerk/ui` installed. Verified: `npm run build` passes.
- 04-project-dialogs: `/editor` home (heading, description, New Project button); Create (live slug preview), Rename (prefilled, autofocus, Enter submits), Delete (destructive confirm) dialogs in `components/editor/project-dialogs.tsx`; `useProjectDialogs` hook (dialog/form/loading state, mock projects in `lib/mock-projects.ts`) shared via `ProjectDialogsProvider` context; sidebar lists projects with rename/delete actions for owned projects only; mobile backdrop scrim closes sidebar. Verified: tsc, eslint pass.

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

- Cache Components is enabled: `auth()` and Clerk components (`SignIn`, `SignUp`) must be wrapped in `<Suspense>` or the build fails.

- `globals.css` had no dark theme at the start of this feature (only the Tailwind import), so tokens were built from `context/ui-context.md`.
