import { Handle, Position } from "@xyflow/react";

/** In loose mode each source handle can also receive connections. */
export function ConnectionHandles() {
  return Object.values(Position).map((position) => (
    <Handle
      key={position}
      id={position}
      type="source"
      position={position}
      className="z-30! size-3! border-2! border-base! bg-copy-primary! opacity-0 transition-opacity group-hover:opacity-100"
    />
  ));
}
