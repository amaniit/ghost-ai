"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";

import { Button } from "@/components/ui/button";

export function ProjectsUnavailable({
  sharedOnly = false,
  retryIdentity = false,
}: {
  sharedOnly?: boolean;
  retryIdentity?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const attempted = useRef(false);

  useEffect(() => {
    if (!retryIdentity || attempted.current) return;
    const timer = setTimeout(() => {
      if (attempted.current) return;
      attempted.current = true;
      startTransition(() => router.refresh());
    }, 1500);
    return () => clearTimeout(timer);
  }, [retryIdentity, router]);

  function retry() {
    attempted.current = true;
    startTransition(() => router.refresh());
  }

  if (sharedOnly) {
    return (
      <p
        role="status"
        className="absolute inset-x-0 top-2 text-center text-sm text-copy-secondary"
      >
        Shared projects are temporarily unavailable.{" "}
        <button
          type="button"
          disabled={pending}
          onClick={retry}
          className="text-brand underline"
        >
          {pending ? "Retrying…" : "Retry"}
        </button>
      </p>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-base px-6 text-center">
      <h1 className="text-lg font-semibold text-copy-primary">
        Couldn’t load projects
      </h1>
      <p role="alert" className="max-w-sm text-sm text-copy-secondary">
        We couldn’t reach the project or account service. Check your connection
        and try again.
      </p>
      <Button disabled={pending} onClick={retry}>
        {pending ? "Retrying…" : "Try again"}
      </Button>
    </main>
  );
}
