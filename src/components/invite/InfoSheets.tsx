"use client";

import { EVENT_SCHEDULE, SITE_CONFIG } from "@/lib/constants";

/** Day-of order of events. Fill EVENT_SCHEDULE in constants when ready. */
export function ItineraryBody() {
  const hasSchedule = EVENT_SCHEDULE.length > 0;

  return (
    <div className="su-sheet-body">
      <h2>Itinerary</h2>
      {hasSchedule ? (
        <>
          <p className="su-muted">How the day unfolds.</p>
          <ul className="su-schedule">
            {EVENT_SCHEDULE.map((item) => (
              <li key={item.label}>
                <span>{item.label}</span>
                <span>{item.time}</span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="su-muted">
          The order of the day is still being written. Check back here once Sheriff and Umu share the
          itinerary.
        </p>
      )}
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
