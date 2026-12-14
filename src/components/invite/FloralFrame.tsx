/**
 * One flowers2 plate clipped to the invite glass bounds.
 * Only top-right and bottom-left arcs are visible (CSS mask) — not a body backdrop.
 */

import { FRAME_FLORAL } from "@/lib/constants";

export function FloralFrame() {
  return (
    <div className="su-floral-inset" aria-hidden="true">
      <img src={FRAME_FLORAL} alt="" className="su-floral-inset-img" draggable={false} />
    </div>
  );
}
