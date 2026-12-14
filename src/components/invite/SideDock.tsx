"use client";

import { Heart, ListOrdered, MapPin, Ticket } from "lucide-react";

export type DockPanel = "ticket" | "map" | "itinerary";

const ITEMS: { id: DockPanel | "invite"; label: string; icon: typeof Heart }[] = [
  { id: "invite", label: "Invite", icon: Heart },
  { id: "ticket", label: "Ticket", icon: Ticket },
  { id: "map", label: "Map", icon: MapPin },
  { id: "itinerary", label: "Itinerary", icon: ListOrdered },
];

export function SideDock({
  panel,
  onSelect,
}: {
  panel: DockPanel | null;
  onSelect: (id: DockPanel | "invite") => void;
}) {
  return (
    <nav className="su-dock glass" aria-label="Invitation">
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const current = item.id === "invite" ? panel === null : panel === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className="su-dock-btn"
            aria-current={current ? "true" : undefined}
            onClick={() => onSelect(item.id)}
          >
            <Icon size={18} aria-hidden="true" />
            <span className="su-dock-label">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
