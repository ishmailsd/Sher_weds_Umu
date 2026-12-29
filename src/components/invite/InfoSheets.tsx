"use client";

import { useEffect, useRef, useState } from "react";
import { EVENT_SCHEDULE, SITE_CONFIG, WEDDING_PARTY, eventWhenLabel } from "@/lib/constants";

/** Date, wedding party, dress, and day-of schedule. Venue stays on the card and Map. */
export function DetailsBody() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState(false);
  const hasSchedule = EVENT_SCHEDULE.length > 0;
  const dress = SITE_CONFIG.event.dresscode?.trim();

  useEffect(() => {
    const modal = rootRef.current?.closest(".su-modal");
    if (!(modal instanceof HTMLElement)) return;

    const check = () => {
      const remaining = modal.scrollHeight - modal.clientHeight - modal.scrollTop;
      setCanScroll(remaining > 16);
    };

    check();
    modal.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    const frame = window.requestAnimationFrame(check);
    return () => {
      modal.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="su-details" ref={rootRef}>
      <div className="su-sheet-body">
        <h2>Details</h2>
        <p className="su-muted">Those standing with Sheriff and Umu.</p>

        <section className="su-party-block">
          <h3>When</h3>
          <p className="su-party-name">{eventWhenLabel()}</p>
        </section>

        <section className="su-party-block">
          <h3>{WEDDING_PARTY.goodMammie.title}</h3>
          <p className="su-party-name">{WEDDING_PARTY.goodMammie.name}</p>
        </section>

        <section className="su-party-block">
          <h3>Bridesmaids</h3>
          <ul className="su-party-list">
            {WEDDING_PARTY.bridesmaids.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </section>

        <section className="su-party-block">
          <h3>Groomsmen</h3>
          <ul className="su-party-list">
            {WEDDING_PARTY.groomsmen.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </section>

        {dress ? (
          <section className="su-party-block">
            <h3>Dress</h3>
            <p className="su-party-name">{dress}</p>
          </section>
        ) : null}

        <section className="su-party-block">
          <h3>Schedule</h3>
          {hasSchedule ? (
            <ul className="su-schedule">
              {EVENT_SCHEDULE.map((item) => (
                <li key={item.label}>
                  <span>{item.label}</span>
                  <span>{item.time}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="su-muted">
              The order of the day is still being written. Check back here once Sheriff and Umu share
              the schedule.
            </p>
          )}
        </section>
      </div>
      {canScroll ? (
        <p className="su-scroll-hint" aria-hidden="true">
          Scroll for more
        </p>
      ) : null}
    </div>
  );
}

export function MapBody() {
  const { venue } = SITE_CONFIG.event;
  if (!venue.confirmed || !venue.mapsEmbedUrl) {
    return (
      <div className="su-sheet-body">
        <h2>Location</h2>
        <p className="su-muted">
          The venue is not set yet. The map will appear here once Sheriff and Umu confirm it.
        </p>
      </div>
    );
  }

  return (
    <div className="su-sheet-body">
      <h2>{venue.name}</h2>
      {venue.address ? <p className="su-muted">{venue.address}</p> : null}
      <iframe
        className="su-map"
        title={`Map of ${venue.name}`}
        src={venue.mapsEmbedUrl}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
      {venue.mapsUrl ? (
        <p>
          <a className="su-link" href={venue.mapsUrl} target="_blank" rel="noreferrer">
            Open in Maps
          </a>
        </p>
      ) : null}
    </div>
  );
}
