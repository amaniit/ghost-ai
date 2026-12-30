import { getCursorColor, getLiveblocks } from "@/lib/liveblocks";
import { getCurrentIdentity, getProjectForUser } from "@/lib/project-access";
import { getInboxRoomId, isInboxRoomId } from "@/lib/inbox-room";
import { PROJECT_ID_PATTERN, readJson } from "@/lib/project-name";

export async function POST(request: Request) {
  const identity = await getCurrentIdentity();
  if (!identity) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const input = await readJson(request);
  if (
    !input ||
    typeof input !== "object" ||
    !("room" in input) ||
    typeof input.room !== "string" ||
    !(PROJECT_ID_PATTERN.test(input.room) || isInboxRoomId(input.room))
  ) {
    return Response.json({ error: "Invalid room ID" }, { status: 400 });
  }

  if (isInboxRoomId(input.room)) {
    // A user may only join their own inbox room, and only to listen.
    if (input.room !== getInboxRoomId(identity.userId)) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
    const liveblocks = getLiveblocks();
    await liveblocks.getOrCreateRoom(input.room, { defaultAccesses: [] });
    const session = liveblocks.prepareSession(identity.userId, {
      userInfo: {
        name: identity.name,
        avatar: identity.avatar,
        color: getCursorColor(identity.userId),
      },
    });
    session.allow(input.room, session.READ_ACCESS);
    const { body, status } = await session.authorize();
    return new Response(body, {
      status,
      headers: { "Content-Type": "application/json" },
    });
  }

  const project = await getProjectForUser(identity, input.room);
  if (!project) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const liveblocks = getLiveblocks();
  await liveblocks.getOrCreateRoom(project.id, { defaultAccesses: [] });

  const session = liveblocks.prepareSession(identity.userId, {
    userInfo: {
      name: identity.name,
      avatar: identity.avatar,
      color: getCursorColor(identity.userId),
    },
  });
  session.allow(project.id, session.FULL_ACCESS);

  const { body, status } = await session.authorize();
  return new Response(body, {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
