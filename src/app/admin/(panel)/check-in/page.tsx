"use client";

import { useState } from "react";
import type { DoorInvite } from "@/lib/types";

function expected(invite: DoorInvite) {
  return invite.seatsClaimed ?? invite.seatsAllowed;
}

function replyLabel(attending: string | null) {
  if (attending === "yes") return "Coming";
  if (attending === "no") return "Declined";
  return "No reply";
}

export default function CheckInPage() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<DoorInvite | null>(null);
  const [matches, setMatches] = useState<DoorInvite[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function search(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setMessage(null);
    setSelected(null);
    setMatches([]);
    try {
      const res = await fetch(`/api/admin/invites/lookup?q=${encodeURIComponent(query.trim())}`);
      const data = (await res.json()) as {
        invite?: DoorInvite | null;
        matches?: DoorInvite[];
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? "No match.");
        setPending(false);
        return;
      }
      setSelected(data.invite ?? null);
      setMatches(data.matches ?? []);
    } catch {
      setError("Could not search.");
    } finally {
      setPending(false);
    }
  }

  async function checkIn(invite: DoorInvite) {
    setPending(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/invites/check-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tokenOrUrl: invite.token }),
      });
      const data = (await res.json()) as {
        invite?: DoorInvite;
        message?: string;
        error?: string;
      };
      if (data.invite) setSelected(data.invite);
      if (!res.ok) {
        setError(data.error ?? "Could not check in.");
        setPending(false);
        return;
      }
      setMessage(data.message ?? "Checked in.");
      setMatches([]);
    } catch {
      setError("Could not check in.");
    } finally {
      setPending(false);
    }
  }

  const card = selected;

  return (
    <section className="su-solid">
      <h1 className="su-hosts" style={{ fontSize: "2.2rem" }}>
        Check-in
      </h1>
      <p className="su-muted">Paste the ticket link, or type the guest&apos;s name.</p>
      <form onSubmit={search} style={{ marginTop: "1rem" }}>
        <label className="su-field">
          Ticket or name
          <input
            className="su-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Link, or Aminata"
            required
          />
        </label>
        <button className="su-btn" type="submit" disabled={pending}>
          {pending ? "Looking…" : "Find"}
        </button>
      </form>

      {error ? <p className="su-error">{error}</p> : null}
      {message ? <p className="su-muted">{message}</p> : null}

      {matches.length > 1 ? (
        <div style={{ marginTop: "0.5rem" }}>
          <p className="su-muted">Several people match. Choose one.</p>
          {matches.map((invite) => (
            <article key={invite.id} className="su-guest">
              <h3>{invite.displayName}</h3>
              <p className="su-muted">
                {replyLabel(invite.attending)}
                {invite.tableNumber ? ` · Table ${invite.tableNumber}` : ""}
              </p>
              <button type="button" className="su-btn-ghost" onClick={() => setSelected(invite)}>
                Select
              </button>
            </article>
          ))}
        </div>
      ) : null}

      {card ? (
        <article className="su-guest">
          <span className="su-pill">{replyLabel(card.attending)}</span>
          <h3>{card.displayName}</h3>
          <p className="su-muted">
            {card.checkedInCount}/{expected(card)} in
            {card.tableNumber ? ` · Table ${card.tableNumber}` : ""}
            {card.tableNotes ? ` · ${card.tableNotes}` : ""}
          </p>
          {card.guestNames.length > 0 ? (
            <p className="su-muted">{card.guestNames.join(", ")}</p>
          ) : null}
          <div className="su-row-actions">
            <button
              type="button"
              className="su-btn"
              disabled={pending || card.attending !== "yes" || card.checkedInCount >= expected(card)}
              onClick={() => checkIn(card)}
            >
              {card.checkedInCount >= expected(card) && card.attending === "yes"
                ? "Already in"
                : "Check in"}
            </button>
          </div>
        </article>
      ) : null}
    </section>
  );
}
