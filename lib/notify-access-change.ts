import { clerkClient } from "@clerk/nextjs/server";

import { getInboxRoomId } from "@/lib/inbox-room";
import { getLiveblocks } from "@/lib/liveblocks";

/**
 * Tells the user behind `email` (if they have an account) that their project
 * list changed, so an open editor refreshes without a page reload.
 *
 * Best effort: the database stays the source of truth and every page load
 * reads it, so failures are logged and never fail the share request.
 */
export async function notifyProjectsChanged(email: string): Promise<void> {
  try {
    const { users } = await clerkClient();
    const { data } = await users.getUserList({ emailAddress: [email], limit: 5 });
    const userIds = data
      .filter((user) =>
        user.emailAddresses.some(
          (address) =>
            address.verification?.status === "verified" &&
            address.emailAddress.toLowerCase() === email,
        ),
      )
      .map((user) => user.id);

    const liveblocks = getLiveblocks();
    await Promise.all(
      userIds.map(async (userId) => {
        const roomId = getInboxRoomId(userId);
        await liveblocks.getOrCreateRoom(roomId, { defaultAccesses: [] });
        await liveblocks.broadcastEvent(roomId, { type: "projects-changed" });
      }),
    );
  } catch (error) {
    console.warn(
      "Could not notify collaborator of access change",
      error instanceof Error ? error.name : "Unknown",
    );
  }
}
