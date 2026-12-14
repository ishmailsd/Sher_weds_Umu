"use client";

import { useEffect, useState } from "react";

type Summary = {
  counts: { total: number; yes: number; no: number; pending: number; checkedIn: number };
  recent: { id: string; title: string; body: string | null; createdAt: string }[];
};

const STATS: { key: keyof Summary["counts"]; label: string }[] = [
  { key: "total", label: "Invited" },
  { key: "yes", label: "Coming" },
  { key: "pending", label: "Waiting" },
  { key: "no", label: "Declined" },
  { key: "checkedIn", label: "In" },
];

export default function AdminHomePage() {
  const [data, setData] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancel = false;
    fetch("/api/admin/summary")
      .then(async (res) => {
        const body = (await res.json()) as Summary & { error?: string };
        if (cancel) return;
        if (!res.ok) {
          setError(body.error ?? "Could not load the overview.");
          return;
        }
        setData(body);
      })
      .catch(() => {
        if (!cancel) setError("Could not load the overview.");
      });
    return () => {
      cancel = true;
    };
  }, []);

  return (
    <>
      <section className="su-solid">
        <h1 className="su-hosts" style={{ fontSize: "2.2rem" }}>
          Overview
        </h1>
        {error ? <p className="su-error">{error}</p> : null}
        <div className="su-stats" style={{ marginTop: "1rem" }}>
          {STATS.map((stat) => (
            <div key={stat.key} className="su-stat">
              <strong>{data ? data.counts[stat.key] : "–"}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="su-solid">
        <h2 className="su-hosts" style={{ fontSize: "1.6rem" }}>
          Recent replies
        </h2>
        {!data ? <p className="su-muted">Loading…</p> : null}
        {data && data.recent.length === 0 ? <p className="su-muted">No replies yet.</p> : null}
        {data?.recent.map((note) => (
          <article key={note.id} className="su-guest">
            <h3>{note.title}</h3>
            {note.body ? <p className="su-muted">{note.body}</p> : null}
            <p className="su-serial" style={{ textAlign: "left" }}>
              {new Date(note.createdAt).toLocaleString()}
            </p>
          </article>
        ))}
      </section>
    </>
  );
}
