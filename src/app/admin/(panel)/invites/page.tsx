"use client";

import { useCallback, useEffect, useState } from "react";
import type { AdminInvite } from "@/lib/types";

type Duplicate = {
  error: string;
  matches: AdminInvite[];
  pending: {
    displayName: string;
    seatsAllowed: number;
    phone: string;
    email: string;
    tableNumber: string;
    tableNotes: string;
  };
};

function statusLabel(invite: AdminInvite): string {
  if (invite.checkedInAt) return "In";
  if (invite.attending === "yes") return "Coming";
  if (invite.attending === "no") return "Declined";
  return "No reply";
}

/** Keep table field digits-only while typing. */
function digitsOnly(value: string) {
  return value.replace(/\D/g, "").slice(0, 10);
}

export default function InvitesPage() {
  const [invites, setInvites] = useState<AdminInvite[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [duplicate, setDuplicate] = useState<Duplicate | null>(null);
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [lastCreated, setLastCreated] = useState<AdminInvite | null>(null);
  const [tableDraft, setTableDraft] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/invites");
    const data = (await res.json()) as { invites?: AdminInvite[]; error?: string };
    if (!res.ok) {
      setError(data.error ?? "Could not load invites.");
      return;
    }
    setInvites(data.invites ?? []);
    setError(null);
  }, []);

  useEffect(() => {
    let cancel = false;
    fetch("/api/admin/invites")
      .then(async (res) => {
        const data = (await res.json()) as { invites?: AdminInvite[]; error?: string };
        if (cancel) return;
        if (!res.ok) {
          setError(data.error ?? "Could not load invites.");
          return;
        }
        setInvites(data.invites ?? []);
      })
      .catch(() => {
        if (!cancel) setError("Could not load invites.");
      });
    return () => {
      cancel = true;
    };
  }, []);

  async function create(
    payload: Duplicate["pending"],
    forceDuplicate = false,
    form?: HTMLFormElement
  ) {
    setCreating(true);
    setNotice(null);
    setLastCreated(null);
    try {
      const res = await fetch("/api/admin/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, forceDuplicate }),
      });
      const data = (await res.json()) as {
        invite?: AdminInvite;
        error?: string;
        code?: string;
        matches?: AdminInvite[];
      };
      if (res.status === 409 && data.code === "DUPLICATE_CONTACT") {
        setDuplicate({
          error: data.error ?? "This contact already has an invite.",
          matches: data.matches ?? [],
          pending: payload,
        });
        setCreating(false);
        return;
      }
      if (!res.ok || !data.invite) {
        setError(data.error ?? "Could not create the invite.");
        setCreating(false);
        return;
      }
      setDuplicate(null);
      form?.reset();
      setTableDraft("");
      setLastCreated(data.invite);
      setNotice(
        data.invite.whatsappUrl
          ? "Invite created. Open WhatsApp to send it, or copy the link."
          : "Invite created. Copy the link to share (add a phone to enable WhatsApp)."
      );
      await load();
    } catch {
      setError("Could not create the invite.");
    } finally {
      setCreating(false);
    }
  }

  async function copyLink(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setNotice("Link copied.");
    } catch {
      setNotice(url);
    }
  }

  async function remove(id: string) {
    const res = await fetch(`/api/admin/invites/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setError("Could not delete that invite.");
      return;
    }
    setInvites((rows) => rows.filter((row) => row.id !== id));
    if (lastCreated?.id === id) setLastCreated(null);
    setNotice("Invite deleted. That link no longer works.");
  }

  return (
    <>
      <section className="su-solid">
        <h1 className="su-hosts" style={{ fontSize: "2.2rem" }}>
          Invites
        </h1>
        <p className="su-muted">
          One party, one link, one ticket. To resend, open WhatsApp or copy the same link — don&apos;t
          create a second party.
        </p>
        <form
          style={{ marginTop: "1rem" }}
          onSubmit={(event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const body = Object.fromEntries(new FormData(form).entries());
            void create(
              {
                displayName: String(body.displayName ?? ""),
                seatsAllowed: Number(body.seatsAllowed ?? 1),
                phone: String(body.phone ?? ""),
                email: String(body.email ?? ""),
                tableNumber: digitsOnly(String(body.tableNumber ?? "")),
                tableNotes: String(body.tableNotes ?? ""),
              },
              false,
              form
            );
          }}
        >
          <label className="su-field">
            Name
            <input className="su-input" name="displayName" required maxLength={120} placeholder="The Sesay family" />
          </label>
          <label className="su-field">
            Seats
            <input className="su-input" name="seatsAllowed" type="number" min={1} max={20} defaultValue={1} required />
          </label>
          <label className="su-field">
            Phone
            <input className="su-input" name="phone" placeholder="076… or +232…" maxLength={25} />
          </label>
          <label className="su-field">
            Email
            <input className="su-input" name="email" type="email" />
          </label>
          <label className="su-field">
            Table
            <input
              className="su-input"
              name="tableNumber"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={10}
              placeholder="Optional — digits only"
              value={tableDraft}
              onChange={(e) => setTableDraft(digitsOnly(e.target.value))}
            />
          </label>
          <label className="su-field">
            Table note
            <input className="su-input" name="tableNotes" maxLength={200} />
          </label>
          {error ? <p className="su-error">{error}</p> : null}
          {notice ? <p className="su-muted">{notice}</p> : null}
          {lastCreated ? (
            <div className="su-row-actions" style={{ marginBottom: "0.75rem" }}>
              {lastCreated.whatsappUrl ? (
                <a className="su-btn" href={lastCreated.whatsappUrl} target="_blank" rel="noreferrer">
                  Open in WhatsApp
                </a>
              ) : null}
              <button type="button" className="su-btn-ghost" onClick={() => copyLink(lastCreated.inviteUrl)}>
                Copy link
              </button>
            </div>
          ) : null}
          <button className="su-btn" type="submit" disabled={creating}>
            {creating ? "Creating…" : "Create invite"}
          </button>
        </form>

        {duplicate ? (
          <div style={{ marginTop: "1rem" }}>
            <p className="su-error">{duplicate.error}</p>
            {duplicate.matches.map((match) => (
              <article key={match.id} className="su-guest">
                <h3>{match.displayName}</h3>
                <p className="su-muted">{statusLabel(match)}</p>
                <div className="su-row-actions">
                  <button type="button" className="su-btn-ghost" onClick={() => copyLink(match.inviteUrl)}>
                    Copy link
                  </button>
                  {match.whatsappUrl ? (
                    <a className="su-btn" href={match.whatsappUrl} target="_blank" rel="noreferrer">
                      Open in WhatsApp
                    </a>
                  ) : null}
                </div>
              </article>
            ))}
            <button
              type="button"
              className="su-btn"
              style={{ marginTop: "0.6rem" }}
              onClick={() => void create(duplicate.pending, true)}
            >
              Create anyway
            </button>
          </div>
        ) : null}
      </section>

      <section className="su-solid">
        <h2 className="su-hosts" style={{ fontSize: "1.6rem" }}>
          Guest list
        </h2>
        {invites.length === 0 ? <p className="su-muted">No invites yet.</p> : null}
        {invites.map((invite) => (
          <InviteRow
            key={invite.id}
            invite={invite}
            editing={editingId === invite.id}
            onEdit={() => setEditingId(editingId === invite.id ? null : invite.id)}
            onCopy={() => copyLink(invite.inviteUrl)}
            onDelete={() => remove(invite.id)}
            onSaved={(next) => {
              setInvites((rows) => rows.map((row) => (row.id === next.id ? next : row)));
              setEditingId(null);
              setNotice("Saved.");
            }}
          />
        ))}
      </section>
    </>
  );
}

function InviteRow({
  invite,
  editing,
  onEdit,
  onCopy,
  onDelete,
  onSaved,
}: {
  invite: AdminInvite;
  editing: boolean;
  onEdit: () => void;
  onCopy: () => void;
  onDelete: () => void;
  onSaved: (invite: AdminInvite) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [rowError, setRowError] = useState<string | null>(null);
  const [tableEdit, setTableEdit] = useState(invite.tableNumber ?? "");

  useEffect(() => {
    if (editing) setTableEdit(invite.tableNumber ?? "");
  }, [editing, invite.tableNumber]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget).entries());
    setSaving(true);
    setRowError(null);
    try {
      const res = await fetch(`/api/admin/invites/${invite.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: String(body.displayName ?? ""),
          seatsAllowed: Number(body.seatsAllowed ?? invite.seatsAllowed),
          phone: String(body.phone ?? ""),
          email: String(body.email ?? ""),
          tableNumber: digitsOnly(String(body.tableNumber ?? "")),
          tableNotes: String(body.tableNotes ?? ""),
        }),
      });
      const data = (await res.json()) as { invite?: AdminInvite; error?: string };
      if (!res.ok || !data.invite) {
        setRowError(data.error ?? "Could not save.");
        setSaving(false);
        return;
      }
      onSaved(data.invite);
    } catch {
      setRowError("Could not save.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className="su-guest">
      <span className="su-pill">{statusLabel(invite)}</span>
      <h3>{invite.displayName}</h3>
      <p className="su-muted">
        {invite.seatsAllowed} seats
        {invite.tableNumber ? ` · Table ${invite.tableNumber}` : ""}
        {invite.phone ? ` · ${invite.phone}` : ""}
      </p>
      {invite.message ? <p className="su-muted">“{invite.message}”</p> : null}
      <div className="su-row-actions">
        {invite.whatsappUrl ? (
          <a className="su-btn" href={invite.whatsappUrl} target="_blank" rel="noreferrer">
            Open in WhatsApp
          </a>
        ) : null}
        <button type="button" className="su-btn-ghost" onClick={onCopy}>
          Copy link
        </button>
        <button type="button" className="su-btn-ghost" onClick={onEdit}>
          {editing ? "Close" : "Edit"}
        </button>
        {confirming ? (
          <button type="button" className="su-btn" onClick={onDelete}>
            Confirm delete
          </button>
        ) : (
          <button type="button" className="su-btn-ghost" onClick={() => setConfirming(true)}>
            Delete
          </button>
        )}
      </div>
      {editing ? (
        <form onSubmit={save} style={{ marginTop: "0.8rem" }}>
          <label className="su-field">
            Name
            <input className="su-input" name="displayName" defaultValue={invite.displayName} required />
          </label>
          <label className="su-field">
            Seats
            <input
              className="su-input"
              name="seatsAllowed"
              type="number"
              min={1}
              max={20}
              defaultValue={invite.seatsAllowed}
            />
          </label>
          <label className="su-field">
            Phone
            <input className="su-input" name="phone" defaultValue={invite.phone ?? ""} />
          </label>
          <label className="su-field">
            Email
            <input className="su-input" name="email" type="email" defaultValue={invite.email ?? ""} />
          </label>
          <label className="su-field">
            Table
            <input
              className="su-input"
              name="tableNumber"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={10}
              placeholder="Optional — digits only"
              value={tableEdit}
              onChange={(e) => setTableEdit(digitsOnly(e.target.value))}
            />
          </label>
          <label className="su-field">
            Table note
            <input className="su-input" name="tableNotes" defaultValue={invite.tableNotes ?? ""} />
          </label>
          {rowError ? <p className="su-error">{rowError}</p> : null}
          <button className="su-btn" type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </button>
        </form>
      ) : null}
    </article>
  );
}
