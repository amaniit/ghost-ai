import { redirect } from "next/navigation";
import { Suspense } from "react";

import { EditorHome } from "@/components/editor/editor-home";
import { EditorShell } from "@/components/editor/editor-shell";
import { getCurrentIdentity } from "@/lib/project-access";
import { getUserProjects } from "@/lib/projects";

async function EditorContent() {
  const identity = await getCurrentIdentity();
  if (!identity) redirect("/sign-in");

  const { owned, shared } = await getUserProjects(identity);

  return (
    <EditorShell ownedProjects={owned} sharedProjects={shared}>
      <EditorHome />
    </EditorShell>
  );
}

export default function EditorPage() {
  return (
    <Suspense fallback={null}>
      <EditorContent />
    </Suspense>
  );
}
