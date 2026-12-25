Whenever I open to test it on the browser, I get two errors on the left-hand corner with two issues in red. I am pasting the issues here. It is always coming and bothering me. 

## Error Type
Console Error

## Error Message
A tree hydrated but some attributes of the server rendered HTML didn't match the client properties. This won't be patched up. This can happen if a SSR-ed Client Component used:

- A server/client branch `if (typeof window !== 'undefined')`.
- Variable input such as `Date.now()` or `Math.random()` which changes each time it's called.
- Date formatting in a user's locale which doesn't match the server.
- External changing data without sending a snapshot of it along with the HTML.
- Invalid HTML tag nesting.

It can also happen if the client has a browser extension installed which messes with the HTML before React loaded.

https://react.dev/link/hydration-mismatch

  ...
    <HotReload globalError={[...]} webSocket={WebSocket} staticIndicatorState={{pathname:null, ...}}>
      <AppDevOverlayErrorBoundary globalError={[...]}>
        <ReplaySsrOnlyErrors>
        <DevRootHTTPAccessFallbackBoundary>
          <HTTPAccessFallbackBoundary notFound={<NotAllowedRootHTTPFallbackError>}>
            <HTTPAccessFallbackErrorBoundary pathname="/editor" notFound={<NotAllowedRootHTTPFallbackError>} ...>
              <RedirectBoundary>
                <RedirectErrorBoundary router={{...}}>
                  <Head headRenderTree={{...}}>
                    <__next_viewport_boundary__>
                    <MetadataWrapper>
                      <__next_metadata_boundary__>
                        <div
                          hidden={true}
-                         bis_skin_checked="1"
                        >
                    ...
                  <__next_root_layout_boundary__>
                    <SegmentViewNode type="layout" pagePath="layout.tsx">
                      <SegmentTrieNode>
                      <link>
                      <script>
                      <RootLayout>
                        <html lang="en" className="geist_a715...">
                          <body
                            className="min-h-full flex flex-col"
-                           __processed_ed2074e9-610f-4ae1-84a7-1dc477ee3ed0__="true"
-                           bis_register="W3sibWFzdGVyIjp0cnVlLCJleHRlbnNpb25JZCI6ImVwcGlvY2VtaG1ubGJoanBsY2drb2ZjaWll..."
                          >
                  ...



    at div (<anonymous>:null:null)

Next.js version: 16.5.1 (Turbopack)


## Error Type
Console Error

## Error Message
A tree hydrated but some attributes of the server rendered HTML didn't match the client properties. This won't be patched up. This can happen if a SSR-ed Client Component used:

- A server/client branch `if (typeof window !== 'undefined')`.
- Variable input such as `Date.now()` or `Math.random()` which changes each time it's called.
- Date formatting in a user's locale which doesn't match the server.
- External changing data without sending a snapshot of it along with the HTML.
- Invalid HTML tag nesting.

It can also happen if the client has a browser extension installed which messes with the HTML before React loaded.

https://react.dev/link/hydration-mismatch

  ...
    <RenderFromTemplateContext>
      <ScrollHandler renderTree={{...}}>
        <InnerScrollHandler scrollRef={{scrollRef:null, ...}} renderTree={{...}}>
          <ErrorBoundary errorComponent={undefined} errorStyles={undefined} errorScripts={undefined}>
            <LoadingBoundary name="editor/" loading={null}>
              <HTTPAccessFallbackBoundary notFound={undefined} forbidden={undefined} unauthorized={undefined}>
                <RedirectBoundary>
                  <RedirectErrorBoundary router={{...}}>
                    <InnerLayoutRouter url="/editor" tree={[...]} params={{}} renderTree={{...}} segmentPath={[...]} ...>
                      <SegmentViewNode type="page" pagePath="editor/pag...">
                        <SegmentTrieNode>
                        <EditorPage>
                          <EditorShell>
                            <div
                              className="flex h-screen flex-col bg-base"
-                             bis_skin_checked="1"
                            >
                              <EditorNavbar isSidebarOpen={false} onToggleSidebar={function onToggleSidebar}>
                                <header className="relative z...">
                                  <div
                                    className="flex items-center justify-start"
-                                   bis_skin_checked="1"
                                  >
                                  <div
                                    className="flex items-center justify-center"
-                                   bis_skin_checked="1"
                                  >
                                  <div
                                    className="flex items-center justify-end"
-                                   bis_skin_checked="1"
                                  >
                              <div
                                className="relative min-h-0 flex-1 overflow-hidden"
-                               bis_skin_checked="1"
                              >
                                <ProjectSidebar isOpen={false} onClose={function onClose}>
                                  <aside aria-label="Projects" aria-hidden={true} inert={true} className="absolute t...">
                                    <div
                                      className="flex h-14 shrink-0 items-center justify-between border-b border-surfa..."
-                                     bis_skin_checked="1"
                                    >
                                    ...
                                      <CompositeList elementsRef={{current:[...]}}>
                                        <div
                                          data-orientation="horizontal"
                                          data-activation-direction="none"
                                          data-slot="tabs"
                                          ref={null}
                                          className="group/tabs flex data-horizontal:flex-col min-h-0 flex-1 gap-0"
-                                         bis_skin_checked="1"
                                        >
                                          <div
                                            className="px-4 pt-3"
-                                           bis_skin_checked="1"
                                          >
                                            ...
                                              <CompositeList elementsRef={{current:[...]}} ...>
                                                <div
                                                  data-orientation="horizontal"
                                                  data-activation-direction="none"
                                                  data-base-ui-composite-root=""
                                                  ref={function}
                                                  onFocus={function}
                                                  onKeyDown={function}
                                                  aria-orientation={undefined}
                                                  role="tablist"
                                                  data-slot="tabs-list"
                                                  data-variant="default"
                                                  className="group/tabs-list inline-flex items-center justify-center r..."
-                                                 bis_skin_checked="1"
                                                >
                                          <TabsContent value="my-projects" className="overflow-y...">
                                            <TabsPanel data-slot="tabs-content" className="flex-1 tex..." ...>
                                              <div
                                                data-orientation="horizontal"
                                                data-activation-direction="none"
                                                aria-labelledby={undefined}
                                                hidden={false}
                                                id="base-ui-_R_ad5esnflb_"
                                                role="tabpanel"
                                                tabIndex={0}
                                                inert={false}
                                                data-index={-1}
                                                data-slot="tabs-content"
                                                ref={function}
                                                className="flex-1 text-sm outline-none overflow-y-auto"
-                                               bis_skin_checked="1"
                                              >
                                                <EmptyState icon={<FolderOpen>} title="No project..." ...>
                                                  <div
                                                    className="flex flex-col items-center justify-center gap-2 px-4 py..."
-                                                   bis_skin_checked="1"
                                                  >
                                                    <div
                                                      className="text-copy-faint"
-                                                     bis_skin_checked="1"
                                                    >
                                                    ...
                                          ...
                                    <div
                                      className="shrink-0 border-t border-surface-border p-4"
-                                     bis_skin_checked="1"
                                    >
                                <main className="h-full">
                                  <div
                                    className="flex h-full items-center justify-center text-copy-muted"
-                                   bis_skin_checked="1"
                                  >
+                                   Ghost AI
                      ...
                    ...
          ...



    at div (<anonymous>:null:null)
    at EditorNavbar (components/editor/editor-navbar.tsx:21:7)
    at EditorShell (components/editor/editor-shell.tsx:17:7)
    at EditorPage (app/editor/page.tsx:5:5)

## Code Frame
  19 |   return (
  20 |     <header className="relative z-30 grid h-14 shrink-0 grid-cols-3 items-center border-b border-surface-border bg-surface px-3">
> 21 |       <div className="flex items-center justify-start">
     |       ^
  22 |         <Button
  23 |           variant="ghost"
  24 |           size="icon"

Next.js version: 16.5.1 (Turbopack)
