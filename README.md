# श्री कुम्भेश्वर महादेव धाम

Next.js website with membership, contact and Razorpay donations. See `docs/ARCHITECTURE.md` for what exists and `docs/PLATFORM_PLAN.md` for the full platform.

`src/` Next.js site | `backend/` FastAPI | `database/` SQL migrations | `docs/`

## Run locally
Needs Node 20.9+ and Docker (or any PostgreSQL).

```
npm install
cp .env.example .env.local
docker compose up -d
npm run db:migrate
npm run dev
```
For the Docker database set `DATABASE_URL=postgres://postgres:local_dev_only@localhost:5432/kumbheshwar`.
Checks: `npm run typecheck`, `npm run lint`, `npm run build`.

## Where the keys go
Every key has a named, empty slot in `.env.example`. Locally put values in `.env.local`; in production use Hostinger's environment variables. Never commit real keys.

| Feature | Needs |
|---|---|
| Forms | `DATABASE_URL` (migrated) |
| Registration | `DATABASE_URL` and `DOCUMENT_ENCRYPTION_KEY` |
| Donations and membership fee | database and all three `RAZORPAY_*` values |
| Phone, email, map | `CONTACT_*`, `GOOGLE_MAPS_EMBED_URL` |
| Reserved for later modules | `SMTP_*`, `S3_*`, `BACKEND_*`, `AUTH_JWT_SECRET` |

Without its keys a feature reports that it is unavailable. Nothing is simulated.

### Razorpay
1. Start in Test Mode and generate API keys.
2. Add webhook `https://YOUR-DOMAIN/api/webhooks/razorpay` with a long random secret. Events: `payment.captured`, `payment.failed`, `order.paid`, `refund.processed`.
3. Turn on automatic capture.
4. Make a test donation and confirm the `donations` row becomes `paid`. Then switch to live keys and a live webhook.

## Deploy on Hostinger Business
Hostinger shared hosting does not run PostgreSQL or FastAPI: use a hosted PostgreSQL provider with `DATABASE_SSL=require`.

1. **Back up the current WordPress site.** Deploying on the same domain replaces it. Try a subdomain first.
2. Push this repository to GitHub.
3. hPanel > Websites > Add website > Node.js app > import the repository and leave **Root directory** as `./`.
4. Node 22, build `npm run build`, start `npm start`.
5. Set the environment variables, including `SITE_URL`, before building.
6. Run `npm run db:migrate` once from your computer with the production `DATABASE_URL`.

## Gallery
Add photos to `public/images/gallery` and entries to `src/content/gallery.json` (with pixel width and height; optional `eventDate` as YYYY-MM-DD; `representative: false` for the Dham's own photos). Use a **new filename** when replacing a photo, because optimised images are cached. Current photos are openly licensed; keep `/credits` while they are used.

## Membership desk
Until the admin portal exists, use a trusted computer with the production `.env.local`:
```
npm run members -- fee 1100 12         # rupees, months (or: fee 5100 lifetime)
npm run members -- list
npm run members -- view ID ./review
npm run members -- approve ID
npm run members -- reject ID
npm run members -- link ID             # one-time password link
npm run members -- suspend ID          # or: restore ID
npm run members -- purge
```
Only approved members can log in. When a subscription ends, login reaches only the renewal page until a webhook-verified renewal. Set `SITE_URL` in `.env.local` so links point to the right site.

Approval needs a webhook-verified payment. A decision deletes the Aadhaar document. Run `purge` at least weekly; expired documents are also deleted whenever the registration page is opened. Database backups can still hold deleted documents until the backup expires.

## Before launch
- Get legal advice on collecting Aadhaar (see `docs/PLATFORM_PLAN.md` section 3).
- Set the real phone number (`CONTACT_PHONE`).
- Have the three policy pages reviewed by the trust or its adviser.
