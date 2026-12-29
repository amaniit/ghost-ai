# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- Phase 12: 12-shape-panel

## Current Goal

- Verify the shape panel drag-and-drop on the Liveblocks-backed canvas with signed-in owner and collaborator sessions.

## Completed

- 01-design-system: shadcn/ui configured (base-nova, Tailwind v4); Button, Card, Dialog, Input, Tabs, Textarea, ScrollArea added; lucide-react installed; `cn()` in `lib/utils.ts`; dark-only tokens in `globals.css`. Verified: tsc, eslint, `next build` pass.
- 02-editor: `EditorNavbar` (fixed h-14, left/center/right, PanelLeftOpen/Close toggle), `ProjectSidebar` (floating overlay, slides from left, `isOpen` prop, My Project/Shared tabs with empty states, full-width New Project button), `EditorDialog` pattern (title, description, footer; no real dialogs yet). Verified: tsc, eslint pass.
- 03-auth: `ClerkProvider` in root layout with `dark` theme + CSS-variable overrides (`lib/clerk-appearance.ts`); sign-in/sign-up pages (`app/(auth)/`) with two-panel `AuthLayout` (form only on small screens); `proxy.ts` protects all routes except sign-in/sign-up (from `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `_SIGN_UP_URL`, falling back to `/sign-in` and `/sign-up`); `/` redirects to `/editor` or `/sign-in`; `/editor` route renders `EditorShell`; `UserButton` in navbar right section; `@clerk/ui` installed. Verified: `npm run build` passes.
- 04-project-dialogs: `/editor` home (heading, description, New Project button); Create (live slug preview), Rename (prefilled, autofocus, Enter submits), Delete (destructive confirm) dialogs in `components/editor/project-dialogs.tsx`; `useProjectDialogs` hook (dialog/form/loading state, mock projects in `lib/mock-projects.ts`) shared via `ProjectDialogsProvider` context; sidebar lists projects with rename/delete actions for owned projects only; mobile backdrop scrim closes sidebar. Verified: tsc, eslint pass.
- Phase 5 — 05-project-apis (backend only): `GET/POST /api/projects` (`app/api/projects/route.ts`) and `PATCH/DELETE /api/projects/[projectId]` (`app/api/projects/[projectId]/route.ts`). Clerk `userId` is `ownerId`; project IDs come from the schema's `cuid()`. Missing/blank name defaults to `Untitled Project`; provided names are trimmed and validated (letters, numbers, `-`, `_`, max 100) via `lib/project-name.ts`. Responses: 401 unauthenticated, 404 unknown project, 403 non-owner rename/delete, 400 invalid input. `lib/prisma.ts` now annotates `createPrismaClient(): PrismaClient` (the Accelerate/adapter union made query methods uncallable). Verified: tsc, eslint, `npm run build` pass; endpoints not exercised against a live session.
- 07-wire-editor-home: `/editor` is a server component (`auth()` inside `<Suspense>`) that loads owned + shared projects via the new `lib/projects.ts` (`getUserProjects`; shared = projects where one of the user's Clerk emails is a collaborator) and passes both lists to `EditorShell` -> `ProjectSidebar` (no client-side initial fetch). `useProjectDialogs` now calls the API: create generates a 6-char suffix on open, room ID = `slug-suffix` (shown as "Room ID" preview), `POST /api/projects` with `{ id: roomId, name }`, then `router.push('/editor/<roomId>')`; rename -> `PATCH` + `router.refresh()`; delete -> `DELETE`, redirect to `/editor` if on `/editor/<id>`, else refresh. API errors show inline in the dialogs. `POST /api/projects` now accepts an optional `id` (`parseProjectId` in `lib/project-name.ts`; 400 invalid, 409 duplicate) so project ID and Liveblocks room ID stay aligned. Removed `lib/mock-projects.ts`. Follow-up fixes: Create dialog preview shows only the typed slug (suffix appended silently on submit); added placeholder workspace page `app/editor/[projectId]/page.tsx` (owner/collaborator check via `getAccessibleProject`, else 404) and sidebar items now link to it. Canvas itself still to build. Verified: tsc, eslint, `npm run build` pass; not exercised against a live session.
- Phase 8 — 08-editor-workspace-shell: `/editor/[roomId]` (renamed from `[projectId]`) is a server component: unauthenticated -> redirect `/sign-in`; missing or unauthorized project -> `AccessDenied` (`components/editor/access-denied.tsx`: centered, lock icon, message, link to `/editor`). New `lib/project-access.ts` with `getCurrentIdentity()` (Clerk `userId` + lowercased primary email) and `getProjectForUser()` (owner or collaborator by email); replaces `getAccessibleProject` in `lib/projects.ts`. New client `WorkspaceShell`: full-viewport layout with navbar (project name, Share button, AI sidebar toggle; `EditorNavbar` gained optional `projectName`/AI props), existing `ProjectSidebar` with the current room highlighted (`currentRoomId`, `aria-current`), dark canvas placeholder filling remaining space, and right AI sidebar placeholder (md+ only, toggleable). No canvas, Liveblocks, AI chat, or sharing behavior. Verified: tsc, eslint, `npm run build` pass; not exercised against a live session.
- Phase 9 — 09-share-dialog: Workspace Share opens the collaborator list. Owners can grant access by email, remove collaborators and copy the link with temporary Copied! feedback. Collaborators see only the list. GET, POST and DELETE at `/api/projects/[projectId]/collaborators` enforce membership and owner-only changes. Clerk profiles enrich existing email records with names and avatars when available. No email delivery or schema changes. TypeScript, mocked API role and profile checks, and `npm run build -- --webpack` passed. ESLint passed with one unrelated template warning.

- Phase 9 visual update — Scoped the base color to backgrounds so `text-base` sets font size again. Increased Share input and secondary text contrast. Added a token-based workspace grid with cyan and indigo gradients and responsive panel spacing. Verified compiled CSS, targeted ESLint and default `npm run build` including TypeScript.

- Phase 9 access fix — Project lists, workspace access and collaborator APIs now share one identity with verified Clerk addresses only. Verified secondary addresses qualify. Ownership remains ID-based. Profile matching also excludes unverified addresses. Production build, targeted ESLint and mocked identity, listing, workspace, API and profile checks passed. Live Clerk sessions remain untested.

- Liveblocks reference guides — Corrected six review findings across four local skill guides. All six targeted checks passed and ten affected snippets parsed successfully. No application behavior changed.

- Phase 10 — 10-liveblocks-setup. Added typed cursor and thinking presence, user metadata, a cached Liveblocks Node client and deterministic cursor colors. `POST /api/liveblocks-auth` checks Clerk identity and project membership before getting or creating a private room by project ID and issuing a room-specific session. Production build, targeted ESLint and mocked checks for access, metadata, permissions and client reuse passed. Verified the key in `.env.local` with a read-only room request through the app client.

- Phase 11 — 11-base-canvas. The workspace page stays server-side; `WorkspaceShell` now renders a client `EditorCanvas` (`components/editor/editor-canvas.tsx`) in place of the placeholder. It wraps `LiveblocksProvider` (`/api/liveblocks-auth`), `RoomProvider` (room ID = project ID, initial presence `{ cursor: null, isThinking: false }` because `isThinking` is required by the typed presence) and `ClientSideSuspense` with a loading state. `CanvasErrorBoundary` shows a connection-error fallback with a Try again button that remounts the room. `FlowCanvas` uses `useLiveblocksFlow` (suspense, empty initial nodes/edges) and passes synced nodes, edges, `onNodesChange`, `onEdgesChange`, `onConnect` and `onDelete` to `ReactFlow` with `ConnectionMode.Loose`, `fitView`, dark color mode, `MiniMap` and a dot `Background`, all token-colored. New `types/canvas.ts` holds `CanvasNodeData` (label, color, shape), `CanvasNode` (`canvasNode`), `CanvasEdge` (`canvasEdge`), and `NODE_COLORS` / `NODE_SHAPES` from `ui-context.md`. Out of scope and not added: controls, custom node/edge rendering (so `canvasNode`/`canvasEdge` have no registered renderers yet), persistence, AI, cursors. `Storage` is deliberately not declared in `liveblocks.config.ts`: doing so makes `RoomProvider` require `initialStorage`, and `useLiveblocksFlow` creates the `flow` storage itself. Verified: `tsc`, targeted ESLint and `npm run build` pass; not exercised against a live Clerk/Liveblocks session.

- Phase 12 — 12-shape-panel. New `ShapePanel` (`components/editor/shape-panel.tsx`): floating pill toolbar at the bottom-center of the canvas with draggable icon buttons for rectangle, diamond, circle, pill, cylinder and hexagon. `onDragStart` writes a JSON payload `{ shape, width, height }` to `dataTransfer` under the custom MIME `application/x-ghost-ai-shape`. `types/canvas.ts` gained `SHAPE_DEFAULT_SIZES` (rectangle 160x80, diamond 140x140, circle 100x100, pill 160x64, cylinder 120x120, hexagon 140x120), `ShapeDragPayload` and `SHAPE_DRAG_MIME`. `FlowCanvas` is now wrapped in `ReactFlowProvider` (inner component uses `useReactFlow`) and a wrapper div handles `dragover`/`drop`. On drop the payload is parsed and validated (known shape, positive numbers), the screen position goes through `screenToFlowPosition`, and a `canvasNode` is added via `onNodesChange([{ type: "add", item }])` so Liveblocks syncs it. The node has an empty label, the default color (`#1F1F1F`), the dragged shape, the payload size, and an ID of `<shape>-<timestamp>-<counter>`. New `CanvasNodeView` (`components/editor/canvas-node.tsx`) is registered in `nodeTypes` and draws every shape as a bordered rectangle with a centered label (text color looked up from `NODE_COLORS`); shape-specific visuals and connection handles are still to come. Verified: targeted ESLint and `npm run build` pass; drag and drop not exercised in a live browser session.

- Phase 12 follow-up — shapes, resize and arrows. `CanvasNodeView` now draws each shape: rectangle (`rounded-xl`), circle and pill (`rounded-full`) with CSS, and diamond, hexagon and cylinder as stretchable SVGs on a 100x100 viewBox (`preserveAspectRatio="none"`, non-scaling stroke). Selected nodes show a `NodeResizer` (min 40px; circle keeps its aspect ratio); resize `dimensions` changes sync through Liveblocks (`width`/`height` are stored on the node). Each node has four connection handles (`top`/`right`/`bottom`/`left`, type `source`, small near-white circles revealed on node hover) with `ConnectionMode.Loose`. New `CanvasEdgeView` (`components/editor/canvas-edge.tsx`) registered as `edgeTypes.canvasEdge`: thin smooth-step path in `DEFAULT_EDGE_COLOR` (`#f8fafc`, added to `types/canvas.ts`) that turns brand cyan when selected. The hook's `onConnect` makes untyped edges without arrows, so `FlowCanvas` builds its own `canvasEdge` (id `edge-<timestamp>-<counter>`, closed-arrow `markerEnd`, handle IDs kept) and adds it with `onEdgesChange([{ type: "add", item }])`; the connection preview line is smooth-step too. Verified: targeted ESLint and `npm run build` pass; not exercised in a live browser. Not built: draw.io-style hover arrows that clone a connected node, label editing, node color picker, edge reconnecting.

- Workspace layout fix — Both sidebars now overlay the canvas instead of pushing it. `WorkspaceShell` no longer adds left/right padding to `<main>`, so the canvas keeps its full width at all times. The Projects sidebar (left) and AI sidebar (right) were already absolutely positioned, so they slide over the canvas when open and slide fully out of view (also `inert` and `aria-hidden`) when toggled off. Verified: ESLint and `npm run build` pass; not checked in a live browser.

## In Progress

- None.

## Next Up

- Verify live token issuance for an owner and a collaborator. Confirm a nonmember receives 403.
- Open the same room in two sessions and confirm canvas state syncs.
- Next feature: canvas controls, shape-specific node visuals, connection handles and custom edge rendering.
- Drag each shape onto the canvas in two sessions and confirm the nodes sync.
- Verify the workspace and Share dialog with signed-in owner and collaborator sessions.

## Open Questions

- None.

## Architecture Decisions

- shadcn registry emits `import { cn } from "cn"`; `tsconfig.json` path alias `cn` -> `lib/utils.ts` resolves it (clsx + tailwind-merge) so `components/ui/*` stay unmodified.
- Dark only: `dark` class on `<html>`; shadcn tokens in `globals.css` map onto the project palette from `context/ui-context.md`.

git ## Session Notes

- Cache Components is enabled: `auth()` and Clerk components (`SignIn`, `SignUp`) must be wrapped in `<Suspense>` or the build fails.

- `globals.css` had no dark theme at the start of this feature (only the Tailwind import), so tokens were built from `context/ui-context.md`.
