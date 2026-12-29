# Sheriff & Umu — wedding invitation plan

A one-page digital wedding invitation. Same language and framework as [kisheku_anniv](https://github.com/ishmailsd/kisheku_anniv): Next.js 16 (App Router), React 19, Tailwind CSS v4, Prisma 6, MongoDB, `jose` session cookies, and the private-ticket flow that already works there.

This app is deliberately smaller. No registry, payments, guest photo wall, or ashobi gallery.

## Design

The references are a lit object floating over a dark reflective floor, and a card that comes forward out of a stack. The page is one still scene, not a long scroll.

**Palette.** Deep plum night, orchid purple, baby pink. Cream type. A thin warm highlight on the ring so it reads as light, not as a second theme.

**Three layers, back to front.**

1. **Background.** Full-viewport plum with pink and lilac blooms, so glass has something to blur. A faint floor sits at the bottom.
2. **The scene.** A glass disc (monogram *S & U*) floats and a light travels around its rim. Under it, the invitation card is the pedestal: names, one welcome line, date and venue when they exist. The invitation line sits on the peeking ticket so the script names stay clear.
3. **The ticket.** A second card peeks from behind the invitation. The peek reads **You are invited**. Opening it (peek, or the left menu) brings a solid ticket forward, toward the camera, with a spring. The ticket is solid plum, not another blur layer, so the QR and the reply form stay readable.

**Left menu.** A frosted-glass rail: Invite, Ticket, Map, Details. On a phone it sits along the bottom so it does not cover the card. The Details sheet holds the date, wedding party (`WEDDING_PARTY`), dress, and day-of schedule (`EVENT_SCHEDULE`). The date also stays on the card; the venue stays on the card and Map.

**Motion.** The ring bobs. The rim light rotates. The ticket enters with perspective. `prefers-reduced-motion` turns the loops off.

**No photograph yet.** The disc shows the monogram. When a portrait exists, it replaces the monogram inside the same ring (`SITE_CONFIG.couple.portrait`). No stock photo of strangers.

## What the guest does

1. Opens `/` and reads the invitation.
2. Opens **Ticket**, **Map**, or **Details** from the menu or the peeking card. One sheet at a time. Escape or the backdrop closes it.
3. A personal link `/invite/<token>` is the same page, and the ticket opens immediately.
4. On that ticket they reply yes or no. **Yes** reveals the QR. The QR is the invite URL, same as Kisheku, so the door can paste it at check-in. **No** does not issue a scannable ticket.
5. The token is remembered on that phone (`localStorage`, key `sher_wed_invite_token`) so **Ticket** on `/` finds their card again. The token in the URL is the real credential. Storage is only a bookmark.

There is no public RSVP form on the homepage. Replies happen only on a composed invite link.

## What the couple / door does

| Page | Who | What |
|---|---|---|
| `/admin/login` | Admin or usher | Email + password. Env credentials, bcrypt, httpOnly cookie, 24h. |
| `/admin` | Admin | Counts and recent replies. |
| `/admin/invites` | Admin | Compose a party, copy link, WhatsApp, edit seats and table, delete. Soft duplicate warning on phone/email. |
| `/admin/check-in` | Admin or usher | Paste ticket link, search by name, or Scan QR (Chrome on Android). Mark arrival, including a partial party. |

Ushers only reach check-in. Resend uses the **same** token. Delete kills the old link.

## Data

MongoDB via Prisma. Models: `InviteParty`, `AdminNotification` (RSVP feed on the dashboard), `RateLimitEntry` (login attempts). After schema changes: `npx prisma generate` then `npx prisma db push`. Never `prisma migrate` on MongoDB.

`InviteParty` is one party, one token, one QR. Fields the guest can send: `attending` (`yes` \| `no`), `seatsClaimed` (≤ `seatsAllowed`), optional `guestNames`, optional `message`.

## Fill in later

Edit only `src/lib/constants.ts`.

| When you know it | Set |
|---|---|
| Date | Done: Sunday, 31st January 2027 (`event.date` `2027-01-31`) |
| Ceremony / reception | `event.time.ceremony`, `event.time.reception` |
| Venue | Done: JC Banquet Hall, 26 Bailey Street, Brookfields, Freetown (`event.venue` in constants) |
| Dress, wedding party, schedule, welcome | `event.dresscode`, `WEDDING_PARTY`, `EVENT_SCHEDULE`, `welcome` |
| Portrait | Put a file in `public/images/` and set `couple.portrait` to that path |

Until `dateConfirmed` is true, the page says the date is still to come and the countdown stays hidden. Until `venue.confirmed` is true, the map stays hidden. Do not invent a date or a ceremony time.

Phone numbers typed without a country code are treated as Sierra Leone (`+232`), same helper as Kisheku. A full `+…` number is kept as-is.

## Environment

See `.env.example`.

- `.env` — `DATABASE_URL` (Prisma CLI).
- `.env.local` — secrets (Next.js). Escape `$` in the bcrypt hash as `\$` inside double quotes.
- Vercel — raw hash, no quotes, no backslashes. Set `NEXT_PUBLIC_APP_URL` to the real origin before sending WhatsApp links, or the QR and the message will point at the wrong host.

## Left out on purpose

Registry and Monime, guest photos and cloud storage, SMS, email, ashobi, and meal choice. Check-in supports paste/name plus Chrome-Android QR scan (`BarcodeDetector`). Add other extras only when this invitation needs them.

## Done when

- `/` shows the ring, the invitation card, the peeking ticket, and the glass menu.
- Ticket, map, and details open and close from the menu. The peek opens the ticket.
- `/invite/<token>` opens the ticket. Yes shows a QR of that URL. No does not.
- Admin can create a link, open WhatsApp (or copy), and check a guest in (paste, name, or Scan QR on Android Chrome).
- An usher cannot open the compose page.
- `npm run build` succeeds.
