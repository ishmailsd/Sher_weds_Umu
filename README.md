# Sheriff & Umu — wedding invitation

One-page invitation with a private ticket QR, plus a small admin for composing invites and door check-in.

Stack matches [kisheku_anniv](https://github.com/ishmailsd/kisheku_anniv): Next.js 16, Tailwind CSS v4, Prisma 6, MongoDB. See `PLAN.md` for the design and `STRUCTURE.md` for where files live.

## Setup

```bash
npm install
cp .env.example .env
cp .env.example .env.local
```

1. Put the MongoDB connection string in `.env` as `DATABASE_URL`.
2. In `.env.local`, set `ADMIN_SESSION_SECRET` (`openssl rand -base64 32`), `ADMIN_EMAIL`, and `ADMIN_PASSWORD_HASH`.
3. Hash a password:

```bash
node -e "require('bcryptjs').hash('YOUR_PASSWORD', 12).then(console.log)"
```

In `.env.local`, wrap the hash in double quotes and escape every `$` as `\$`. On Vercel, paste the raw hash with no quotes and no backslashes.

4. Push the schema and start the app:

```bash
npx prisma generate
npx prisma db push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Admin is [/admin](http://localhost:3000/admin).

## Before you send links

Set `NEXT_PUBLIC_APP_URL` to the public origin (no trailing slash). Invite links, WhatsApp text, and ticket QR codes are built from it.

Date and venue are set in `src/lib/constants.ts`. Dress, ceremony times, and portrait are still placeholders. See the table in `PLAN.md`.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Local app |
| `npm run build` | `prisma generate` and production build |
| `npm start` | Serve the production build |
| `npm run db:push` | Create or update MongoDB collections |
| `npm run db:generate` | Regenerate the Prisma client |
