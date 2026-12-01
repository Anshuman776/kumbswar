# श्री कुम्भेश्वर महादेव धाम

Next.js website with membership, contact and Razorpay donations. See `docs/ARCHITECTURE.md` for what exists and `docs/PLATFORM_PLAN.md` for the full platform.

`frontend/` Next.js site | `backend/` FastAPI | `database/` SQL migrations | `docs/`

## Run locally
Needs Node 20.9+ and Docker (or any PostgreSQL).

```
cd frontend
npm install
cp .env.example .env.local
docker compose -f ../docker-compose.yml up -d
npm run db:migrate
npm run dev
```
For the Docker database set `DATABASE_URL=postgres://postgres:local_dev_only@localhost:5432/kumbheshwar`.
Checks: `npm run typecheck`, `npm run lint`, `npm run build`.

## Where the keys go
Every key has a named, empty slot in `frontend/.env.example`. Locally put values in `frontend/.env.local`; in production use Hostinger's environment variables. Never commit real keys.

| Feature | Needs |
|---|---|
| Forms | `DATABASE_URL` (migrated) |
| Donations | database and all three `RAZORPAY_*` values |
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
3. hPanel > Websites > Add website > Node.js app > import the repository and set **Root directory** to `frontend`.
4. Node 22, build `npm run build`, start `npm start`.
5. Set the environment variables, including `SITE_URL`, before building.
6. Run `npm run db:migrate` in `frontend/` once from your computer with the production `DATABASE_URL`.

## Gallery
Add photos to `frontend/public/images/gallery` and entries to `frontend/src/content/gallery.json` (with pixel width and height; optional `eventDate` as YYYY-MM-DD; `representative: false` for the Dham's own photos). Use a **new filename** when replacing a photo, because optimised images are cached. Current photos are openly licensed; keep `/credits` while they are used.

## Before launch
- Set the real phone number (`CONTACT_PHONE`).
- Have the three policy pages reviewed by the trust or its adviser.
