/**
 * Private per-user Liveblocks room used only to nudge a signed-in user's open
 * editor (for example when a project is shared with them). Project IDs cannot
 * contain ":", so these never collide with project rooms.
 */
export function getInboxRoomId(userId: string) {
  return `inbox:${userId}`;
}

export function isInboxRoomId(roomId: string) {
  return roomId.startsWith("inbox:");
}
