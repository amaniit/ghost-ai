"use client";

import { UserButton, useAuth } from "@clerk/nextjs";
import { useOther, useOthersMapped } from "@liveblocks/react/suspense";
import { useViewport } from "@xyflow/react";
import { LoaderCircle } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

const MAX_AVATARS = 5;
const avatarClass =
  "relative grid size-8 place-items-center overflow-hidden rounded-full bg-subtle text-xs font-medium text-copy-primary ring-2 ring-surface";

function CollaboratorAvatar({ name, avatar }: Liveblocks["UserMeta"]["info"]) {
  const [failed, setFailed] = useState(false);
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("");

  return (
    <span role="img" aria-label={name} className={avatarClass}>
      {avatar && !failed ? (
        <Image
          unoptimized
          src={avatar}
          alt=""
          width={32}
          height={32}
          className="size-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        initials.toUpperCase()
      )}
    </span>
  );
}

function CollaboratorCursor({ connectionId }: { connectionId: number }) {
  const { presence, info } = useOther(connectionId, (other) => other);
  const { cursor } = presence;
  const { x, y, zoom } = useViewport();
  if (!cursor) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 z-10 select-none"
      style={{
        transform: `translate(${x + cursor.x * zoom}px, ${y + cursor.y * zoom}px)`,
        color: info.color,
      }}
    >
      <svg width="18" height="20" viewBox="0 0 18 20" fill="currentColor">
        <path d="M1 1L17 13L9 14L4 19Z" stroke="var(--bg-base)" strokeLinejoin="round" />
      </svg>
      <span
        className="-mt-1 ml-3 flex max-w-44 items-center gap-1.5 rounded-xl rounded-tl-none px-2 py-1 text-xs font-medium text-primary-foreground"
        style={{ backgroundColor: info.color }}
      >
        {presence.thinking && (
          <LoaderCircle className="size-3 shrink-0 animate-spin" />
        )}
        <span className="truncate">{info.name}</span>
      </span>
    </div>
  );
}

export function CanvasPresence() {
  const { userId } = useAuth();
  // Subscribe to profiles here so cursor movement only updates individual pointers.
  const others = useOthersMapped((other) =>
    userId && other.id !== userId ? other.info : null,
  );
  const collaborators = others.filter(([, info]) => info !== null);
  const overflow = collaborators.length - MAX_AVATARS;

  return (
    <>
      {collaborators.map(([id]) => (
        <CollaboratorCursor key={id} connectionId={id} />
      ))}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-3 rounded-full border border-surface-border bg-surface/90 p-1.5 shadow-lg backdrop-blur-md transition-[right] duration-200 ease-out sm:group-data-[ai-open=true]/workspace:right-83">
        {collaborators.length > 0 && (
          <>
            <div className="pointer-events-none flex -space-x-2 select-none">
              {collaborators.slice(0, MAX_AVATARS).map(([id, info]) =>
                info && <CollaboratorAvatar key={id} {...info} />,
              )}
              {overflow > 0 && <span className={avatarClass}>+{overflow}</span>}
            </div>
            <span aria-hidden className="h-5 w-px bg-surface-border-subtle" />
          </>
        )}
        <UserButton appearance={{ elements: { userButtonAvatarBox: "size-8!" } }} />
      </div>
    </>
  );
}
