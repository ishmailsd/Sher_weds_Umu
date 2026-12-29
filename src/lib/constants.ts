// ============================================================
// SITE COPY — Sheriff & Umu
//
// This is the only file to edit when the date, venue, dress,
// schedule, or portrait arrive. See PLAN.md.
//
// Date is Sunday, 31st January 2027. Venue is confirmed (JC Banquet Hall).
// Portrait stays null until the photoshoot. The S & U monogram is
// hardcoded in FloatingRing. Ceremony and reception times are still open.
// ============================================================

export const SITE_CONFIG = {
  couple: {
    name1: "Sheriff Koroma",
    name2: "Umu Hawa Bah",
    combinedName: "Sheriff Koroma & Umu Hawa Bah",
    /** Path under /public, or null until a portrait exists. */
    portrait: null as string | null,
  },
  hostsLine: "Together with their families",
  welcome:
    "With joy in our hearts, we invite you to witness the beginning of our life together.",
  event: {
    dateConfirmed: true,
    /** ISO date, only read when dateConfirmed is true. */
    date: "2027-01-31",
    displayDate: "Sunday, 31st January 2027",
    time: {
      ceremony: "",
      reception: "",
    },
    venue: {
      confirmed: true,
      name: "JC Banquet Hall",
      shortName: "JC Banquet Hall",
      address: "26 Bailey Street, Brookfields, Freetown",
      /** JC Guest House / Banquet Hall — lat,lng keeps the embed pin centered. */
      lat: 8.4752322,
      lng: -13.2437147,
      mapsUrl:
        "https://www.google.com/maps/search/?api=1&query=8.4752322,-13.2437147",
      mapsEmbedUrl:
        "https://maps.google.com/maps?q=JC+Banquet+Hall@8.4752322,-13.2437147&ll=8.4752322,-13.2437147&z=17&iwloc=A&output=embed",
    },
    dresscode: "To be announced",
  },
};

/**
 * Wedding party on the Details sheet. Confirm spellings with the couple.
 * Order: Good-Mammie, then bridesmaids, then groomsmen.
 */
export const WEDDING_PARTY = {
  goodMammie: {
    title: "Good-Mammie",
    name: "Mariama K Juldeh Jalloh",
  },
  bridesmaids: [
    "Aminata Barrie",
    "Alda Beckley Thomas",
    "Theresa Gbenda",
    "Zainab Adama Bah",
    "Mabinty Sesay",
  ],
  groomsmen: [
    "Amadu Wurie Barrie",
    "Abubakarr Bah",
    "Abdulai Joseph Mansaray",
    "Abdul Karim Conteh",
    "Ibrahim Bangura",
  ],
};

export type ScheduleItem = { label: string; time: string };

/**
 * Day-of schedule on the Details sheet. Empty → placeholder line.
 * Example: { label: "Ceremony", time: "2:30 PM" }
 */
export const EVENT_SCHEDULE: ScheduleItem[] = [];

/**
 * Scene stack (back → front):
 * 1) photoshoot slides (soft) when BACKGROUND_MODE is "slides"
 * 2) plum / baby-pink wash
 * 3) invite glass + FRAME_FLORAL arcs inside the card
 * 4) cherry blossoms
 *
 * - "wash"   → no slides, wash only
 * - "slides" → dimmed couple photos under the wash (atmospheric, not competing with card florals)
 */
export const BACKGROUND_MODE: "wash" | "slides" = "slides";

/** flowers2 plate clipped inside the invite glass (TR + BL arcs). */
export const FRAME_FLORAL = "/images/flowers2.jpg";

/** Photoshoot slides under the wash when BACKGROUND_MODE is "slides". */
export const BACKGROUND_SLIDES: string[] = [
  "/images/sliders/couples-1.jpg",
  "/images/sliders/couples-2.jpg",
  "/images/sliders/couples-3.jpg",
];

/** Seconds each slide stays before crossfade. */
export const BACKGROUND_SLIDE_SECONDS = 8;

/** Soft pink cherry petals over the scene. */
export const CHERRY_BLOSSOMS = true;

export function eventWhenLabel(): string {
  if (SITE_CONFIG.event.dateConfirmed && SITE_CONFIG.event.displayDate) {
    return SITE_CONFIG.event.displayDate;
  }
  return "Date to be announced";
}

export function eventWhereLabel(): string | null {
  if (!SITE_CONFIG.event.venue.confirmed) return null;
  return SITE_CONFIG.event.venue.shortName || SITE_CONFIG.event.venue.name;
}
