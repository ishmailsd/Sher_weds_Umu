"use client";

import { useState } from "react";
import QRCode from "react-qr-code";
import { SITE_CONFIG, eventWhenLabel, eventWhereLabel } from "@/lib/constants";
import type { PublicInvite } from "@/lib/types";

/**
 * Ticket face. The QR is the invite URL and only appears after a yes.
 * Frontend sends PATCH /api/invite/[token] and replaces local state with
 * the PublicInvite in the response.
 */

export function TicketSheet({
  invite,
  loading,
  missing,
  loadError,
  onUpdated,
}: {
  invite: PublicInvite | null;
  loading: boolean;
  missing: boolean;
  loadError: boolean;
  onUpdated: (invite: PublicInvite) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [attending, setAttending] = useState<"yes" | "no" | null>(invite?.attending ?? null);
  const [seats, setSeats] = useState(invite?.seatsClaimed ?? invite?.seatsAllowed ?? 1);
  const [names, setNames] = useState(invite?.guestNames.join(", ") ?? "");
  const [message, setMessage] = useState(invite?.message ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const showForm = Boolean(invite) && (editing || invite?.attending == null);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!invite || !attending) {
      setError("Let us know if you can come.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const guestNames = names
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean);
      const res = await fetch(`/api/invite/${invite.token}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attending,
          seatsClaimed: attending === "yes" ? seats : undefined,
          guestNames: attending === "yes" ? guestNames : [],
          message,
        }),
      });
      const data = (await res.json()) as { invite?: PublicInvite; error?: string };
      if (!res.ok || !data.invite) {
        setError(data.error ?? "Could not save your reply.");
        setSaving(false);
        return;
      }
      onUpdated(data.invite);
      setEditing(false);
    } catch {
      setError("Could not save your reply.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="su-ticket">
      <p className="su-ticket-kicker">Admit</p>

      {loading ? <p className="su-muted">Looking up your ticket…</p> : null}
      {loadError ? (
        <p className="su-muted">We couldn&apos;t load this invite. Please try the link again.</p>
      ) : null}
      {missing ? (
        <p className="su-muted">This link doesn&apos;t match an invite. Ask the couple for a new one.</p>
      ) : null}

      {!loading && !invite && !missing && !loadError ? (
        <p className="su-muted">
          Your ticket arrives with the private link we send you. Open that link on this phone and
          it will stay here.
        </p>
      ) : null}

      {invite && !showForm && invite.attending === "no" ? (
        <div>
          <p className="su-holder">{invite.displayName}</p>
          <p className="su-muted">Thank you for telling us. We&apos;ll be thinking of you.</p>
          <button type="button" className="su-btn-ghost" onClick={() => setEditing(true)}>
            Change reply
          </button>
        </div>
      ) : null}

      {invite && !showForm && invite.attending === "yes" ? (
        <div className="su-ticket-grid">
          <div>
            <p className="su-holder">{invite.displayName}</p>
            <p className="su-muted">
              {eventWhenLabel()}
              {eventWhereLabel() ? ` · ${eventWhereLabel()}` : ""}
            </p>
            <p>
              {invite.seatsClaimed ?? invite.seatsAllowed}{" "}
              {(invite.seatsClaimed ?? invite.seatsAllowed) === 1 ? "guest" : "guests"}
              {invite.tableNumber ? ` · Table ${invite.tableNumber}` : ""}
            </p>
            {invite.checkedIn ? <p className="su-pill">Checked in</p> : null}
            <div style={{ marginTop: "0.9rem" }}>
              <button type="button" className="su-btn-ghost" onClick={() => setEditing(true)}>
                Change reply
              </button>
            </div>
          </div>
          <div className="su-ticket-qr">
            <div className="su-qr-box">
              <QRCode
                value={invite.ticketUrl}
                size={148}
                bgColor="#fffafb"
                fgColor="#2a122f"
              />
            </div>
            <p className="su-serial">No. {invite.token.slice(-6).toUpperCase()}</p>
            <p className="su-serial">Show this at the door</p>
          </div>
        </div>
      ) : null}

      {invite && showForm ? (
        <form onSubmit={save}>
          <p className="su-holder">{invite.displayName}</p>
          <p className="su-muted">Will you celebrate with {SITE_CONFIG.couple.combinedName}?</p>
          <div className="su-choice">
            <button
              type="button"
              className={attending === "yes" ? "su-btn su-btn-on" : "su-btn-ghost"}
              onClick={() => setAttending("yes")}
            >
              Joyfully yes
            </button>
            <button
              type="button"
              className={attending === "no" ? "su-btn su-btn-on" : "su-btn-ghost"}
              onClick={() => setAttending("no")}
            >
              Can&apos;t make it
            </button>
          </div>

          {attending === "yes" ? (
            <>
              <label className="su-field">
                Guests coming
                <div className="su-stepper">
                  <button
                    type="button"
                    aria-label="Fewer guests"
                    onClick={() => setSeats((n) => Math.max(1, n - 1))}
                  >
                    −
                  </button>
                  <strong>{seats}</strong>
                  <button
                    type="button"
                    aria-label="More guests"
                    onClick={() => setSeats((n) => Math.min(invite.seatsAllowed, n + 1))}
                  >
                    +
                  </button>
                  <span className="su-muted">of {invite.seatsAllowed}</span>
                </div>
              </label>
              <label className="su-field">
                Names, if you&apos;d like
                <input
                  className="su-input"
                  value={names}
                  onChange={(e) => setNames(e.target.value)}
                  placeholder="Separate names with commas"
                  maxLength={400}
                />
              </label>
            </>
          ) : null}

          <label className="su-field">
            A note
            <textarea
              className="su-input"
              rows={3}
              value={message}
              maxLength={500}
              onChange={(e) => setMessage(e.target.value)}
            />
          </label>

          {error ? <p className="su-error">{error}</p> : null}
          <button className="su-btn" type="submit" disabled={saving || !attending}>
            {saving ? "Saving…" : "Save reply"}
          </button>
        </form>
      ) : null}
    </div>
  );
}
