"use client";

import { useEffect, useRef, useState } from "react";
import { ScanLine } from "lucide-react";
import type { DoorInvite } from "@/lib/types";

/**
 * Door check-in (admin + usher):
 *   - paste ticket URL / token, or search by name
 *   - Scan QR via camera (Chrome on Android — BarcodeDetector)
 */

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
  const [cameraOn, setCameraOn] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanLoopRef = useRef<number | null>(null);

  function stopCamera() {
    if (scanLoopRef.current) cancelAnimationFrame(scanLoopRef.current);
    scanLoopRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOn(false);
  }

  useEffect(() => () => stopCamera(), []);

  async function lookup(raw: string) {
    const q = raw.trim();
    if (!q) return;
    setPending(true);
    setError(null);
    setMessage(null);
    setSelected(null);
    setMatches([]);
    try {
      const res = await fetch(`/api/admin/invites/lookup?q=${encodeURIComponent(q)}`);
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
      setQuery(q);
    } catch {
      setError("Could not search.");
    } finally {
      setPending(false);
    }
  }

  async function search(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await lookup(query);
  }

  async function startCamera() {
    setError(null);
    const BD = (
      window as unknown as {
        BarcodeDetector?: new (opts: { formats: string[] }) => {
          detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue: string }>>;
        };
      }
    ).BarcodeDetector;

    if (!BD) {
      setError("Camera scan needs Chrome on Android. Paste the ticket link or search by name.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOn(true);
      await new Promise((r) => setTimeout(r, 50));
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const detector = new BD({ formats: ["qr_code"] });
      const tick = async () => {
        if (!videoRef.current || videoRef.current.readyState < 2) {
          scanLoopRef.current = requestAnimationFrame(tick);
          return;
        }
        try {
          const codes = await detector.detect(videoRef.current);
          if (codes[0]?.rawValue) {
            const value = codes[0].rawValue;
            stopCamera();
            await lookup(value);
            return;
          }
        } catch {
          /* keep scanning */
        }
        scanLoopRef.current = requestAnimationFrame(tick);
      };
      scanLoopRef.current = requestAnimationFrame(tick);
    } catch {
      setError("Could not open camera. Paste the ticket link or search by name.");
      stopCamera();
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
      <p className="su-muted">
        Scan the ticket QR (Chrome on Android), paste the ticket link, or type the guest&apos;s name.
      </p>
      <form onSubmit={search} style={{ marginTop: "1rem" }}>
        <label className="su-field">
          Ticket or name
          <input
            className="su-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Link, or Aminata"
            autoCapitalize="words"
            autoCorrect="off"
          />
        </label>
        <div className="su-row-actions">
          <button className="su-btn" type="submit" disabled={pending || !query.trim()}>
            {pending ? "Looking…" : "Find"}
          </button>
          <button
            type="button"
            className="su-btn-ghost"
            onClick={() => (cameraOn ? stopCamera() : void startCamera())}
          >
            <ScanLine size={16} strokeWidth={1.75} aria-hidden />
            {cameraOn ? "Stop camera" : "Scan QR"}
          </button>
        </div>
      </form>

      {cameraOn ? (
        <video
          ref={videoRef}
          className="su-scan-video"
          muted
          playsInline
          style={{
            marginTop: "0.75rem",
            width: "100%",
            aspectRatio: "1",
            borderRadius: "16px",
            background: "#000",
            objectFit: "cover",
          }}
        />
      ) : null}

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
