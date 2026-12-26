import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { EditorHome } from "@/components/editor/editor-home";
import { EditorShell } from "@/components/editor/editor-shell";
import { getUserProjects } from "@/lib/projects";

async function EditorContent() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { owned, shared } = await getUserProjects(userId);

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
