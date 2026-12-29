"use client";

import { useCallback, useEffect, useState } from "react";
import { SITE_CONFIG, eventWhenLabel, eventWhereLabel } from "@/lib/constants";
import {
  forgetInviteToken,
  readRememberedInviteToken,
  rememberInviteToken,
} from "@/lib/inviteStorage";
import type { PublicInvite } from "@/lib/types";
import { FloralFrame } from "@/components/invite/FloralFrame";
import { DetailsBody, MapBody } from "@/components/invite/InfoSheets";
import { FloatingRing } from "@/components/invite/FloatingRing";
import { Overlay } from "@/components/invite/Overlay";
import { SideDock, type DockPanel } from "@/components/invite/SideDock";
import { TicketSheet } from "@/components/invite/TicketSheet";

/**
 * The only guest screen.
 * `/` passes no invite. `/invite/[token]` passes the party and opens the ticket.
 * A remembered token on this phone lets Ticket reopen their card from `/`.
 */

function Countdown() {
  const iso = SITE_CONFIG.event.date;
  const confirmed = SITE_CONFIG.event.dateConfirmed;
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    if (!confirmed || !iso) return;
    const tick = () => {
      const target = new Date(`${iso}T00:00:00`).getTime();
      const diff = target - Date.now();
      if (Number.isNaN(target) || diff <= 0) {
        setLabel(null);
        return;
      }
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      setLabel(`${days}d  ${hours}h  ${mins}m`);
    };
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, [confirmed, iso]);

  if (!label) return null;
  return <p className="su-count">{label}</p>;
}

export function InviteStage({
  initialInvite = null,
  missing = false,
  loadError = false,
  autoOpenTicket = false,
}: {
  initialInvite?: PublicInvite | null;
  missing?: boolean;
  loadError?: boolean;
  autoOpenTicket?: boolean;
}) {
  const [invite, setInvite] = useState<PublicInvite | null>(initialInvite);
  const [loading, setLoading] = useState(!initialInvite && !missing && !loadError);
  const [panel, setPanel] = useState<DockPanel | null>(autoOpenTicket ? "ticket" : null);
  const close = useCallback(() => setPanel(null), []);

  useEffect(() => {
    if (initialInvite) {
      rememberInviteToken(initialInvite.token);
      return;
    }
    if (missing || loadError) return;

    const token = readRememberedInviteToken();
    if (!token) {
      setLoading(false);
      return;
    }

    let cancel = false;
    fetch(`/api/invite/${token}`)
      .then(async (res) => {
        if (cancel) return;
        if (res.status === 404) {
          forgetInviteToken();
          setLoading(false);
          return;
        }
        if (!res.ok) {
          setLoading(false);
          return;
        }
        const data = (await res.json()) as { invite?: PublicInvite };
        if (!cancel && data.invite) setInvite(data.invite);
        if (!cancel) setLoading(false);
      })
      .catch(() => {
        if (!cancel) setLoading(false);
      });

    return () => {
      cancel = true;
    };
  }, [initialInvite, missing, loadError]);

  const where = eventWhereLabel();
  const meta = where ? `${eventWhenLabel()}  ·  ${where}` : eventWhenLabel();

  return (
    <main className="su-scene">
      {missing ? (
        <p className="su-banner" role="status">
          This invite link isn&apos;t valid.
        </p>
      ) : null}
      {loadError ? (
        <p className="su-banner" role="status">
          We couldn&apos;t open this invite. Try the link again in a moment.
        </p>
      ) : null}

      <FloatingRing />

      <div className="su-plinth">
        <button
          type="button"
          className="su-peek"
          aria-label="Open ticket"
          onClick={() => setPanel("ticket")}
        >
          You are invited
        </button>
        <article className="su-card glass">
          <FloralFrame />
          <h1 className="su-names">
            <span>{SITE_CONFIG.couple.name1}</span>
            <span className="su-and">&amp;</span>
            <span>{SITE_CONFIG.couple.name2}</span>
          </h1>
          <p className="su-hosts">{SITE_CONFIG.hostsLine}</p>
          <div className="su-rule" aria-hidden="true" />
          <p className="su-welcome">{SITE_CONFIG.welcome}</p>
          <p className="su-meta">{meta}</p>
          <Countdown />
        </article>
      </div>

      <div className="su-floor" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <SideDock
        panel={panel}
        onSelect={(id) => setPanel(id === "invite" ? null : id)}
      />

      <Overlay open={panel === "ticket"} title="Your ticket" drama onClose={close}>
        <TicketSheet
          key={invite?.token ?? "empty"}
          invite={invite}
          loading={loading}
          missing={missing}
          loadError={loadError}
          onUpdated={setInvite}
        />
      </Overlay>
      <Overlay open={panel === "map"} title="Location" onClose={close}>
        <MapBody />
      </Overlay>
      <Overlay open={panel === "details"} title="Details" onClose={close}>
        <DetailsBody />
      </Overlay>
    </main>
  );
}
