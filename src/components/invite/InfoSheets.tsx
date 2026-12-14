"use client";

import { EVENT_SCHEDULE, SITE_CONFIG, eventWhenLabel, eventWhereLabel } from "@/lib/constants";

export function DetailsBody() {
  const { event } = SITE_CONFIG;
  const where = eventWhereLabel();
  const times = [
    event.time.ceremony ? `Ceremony ${event.time.ceremony}` : null,
    event.time.reception ? `Reception ${event.time.reception}` : null,
  ].filter(Boolean);

  return (
    <div className="su-sheet-body">
      <h2>The day</h2>
      <p className="su-muted">{SITE_CONFIG.welcome}</p>
      <dl className="su-dl">
        <div>
          <dt>When</dt>
          <dd>{eventWhenLabel()}</dd>
        </div>
        <div>
          <dt>Where</dt>
          <dd>{where ?? event.venue.name}</dd>
        </div>
        {event.venue.confirmed && event.venue.address ? (
          <div>
            <dt>Address</dt>
            <dd>{event.venue.address}</dd>
          </div>
        ) : null}
        {times.length > 0 ? (
          <div>
            <dt>Time</dt>
            <dd>{times.join(" · ")}</dd>
          </div>
        ) : null}
        <div>
          <dt>Dress</dt>
          <dd>{event.dresscode}</dd>
        </div>
      </dl>
      {EVENT_SCHEDULE.length > 0 ? (
        <ul className="su-schedule">
          {EVENT_SCHEDULE.map((item) => (
            <li key={item.label}>
              <span>{item.label}</span>
              <span>{item.time}</span>
            </li>
          ))}
        </ul>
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
