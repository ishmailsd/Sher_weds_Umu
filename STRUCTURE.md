# Structure — Sheriff & Umu

See `PLAN.md` for the design and the product rules.

## Stack

- Next.js 16 App Router, `src/proxy.ts` for admin auth
- Tailwind CSS v4 and glass styles in `src/app/globals.css`
- Fonts: Great Vibes, Cormorant Garamond, Lato — latin woff2 self-hosted in `src/app/fonts` via `next/font/local`
- MongoDB + Prisma 6 (`prisma db push`, never migrate)
- Tickets: `InviteParty` → `/invite/<token>` → QR of that URL → `/admin/check-in`

## Map

```
sher_wed_umu/
├── PLAN.md
├── prisma/schema.prisma          # InviteParty, AdminNotification, RateLimitEntry
├── .env.example
└── src/
    ├── proxy.ts                  # /admin session gate (usher → check-in only)
    ├── app/
    │   ├── page.tsx              # Public invitation
    │   ├── layout.tsx            # Root layout + next/font/local
    │   ├── fonts/                # Latin woff2 + OFL licenses
    │   ├── invite/[token]/       # Same page, ticket open, this party loaded
    │   ├── admin/(panel)/        # Dashboard, invites, check-in
    │   ├── admin/login/
    │   └── api/
    │       ├── invite/[token]/   # GET ticket, PATCH reply
    │       └── admin/            # login, invites, lookup, check-in, summary
    ├── components/
    │   ├── BackgroundSlider.tsx  # Soft slides under plum wash
    │   ├── CherryBlossoms.tsx    # Optional falling pink petals
    │   ├── invite/               # Ring, FloralFrame, ticket/map/details
    │   └── admin/
    ├── lib/
    │   ├── constants.ts          # Copy + BACKGROUND_MODE / FRAME_FLORAL / slides
    │   ├── invite.ts             # Token, WhatsApp link, public JSON shape
    │   └── session.ts            # Admin JWT cookie
    └── public/images/sliders/    # Couple photos for BACKGROUND_SLIDES
```

Scene layers (back → front): slides → wash → glass + floral arcs → blossoms.

## Guest and admin contracts

`GET /api/invite/[token]` → `{ invite }` where `invite` matches `PublicInvite` in `src/lib/types.ts`.

`PATCH /api/invite/[token]` body: `{ attending: "yes" | "no", seatsClaimed?, guestNames?, message? }`.

`POST /api/admin/invites` body: `{ displayName, seatsAllowed, phone?, email?, tableNumber?, tableNotes?, forceDuplicate? }`.

`409` + `code: "DUPLICATE_CONTACT"` when phone or email already has a party, unless `forceDuplicate` is true.

The homepage does not call the database. The token page and admin APIs do.
