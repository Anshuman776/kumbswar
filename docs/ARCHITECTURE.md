# Architecture

- **Website (`frontend/`):** Next.js. Pages, public forms, Razorpay order creation and webhook.
- **PostgreSQL:** schema in `database/migrations`, shared by both services. Add numbered files; never edit an applied one.
- **`backend/`:** FastAPI, hosted separately (VPS or container host). Future portal, admin and email worker. All `/v1` routes need a service token.

## Donation rules
1. `/api/donations/order` validates the amount, stores the intent, opens a Razorpay order.
2. The browser's checkout callback is never trusted; the page polls for status.
3. Only `/api/webhooks/razorpay` marks a donation paid, after checking signature, amount, currency and order.
4. Each event id is processed once. A second payment on one order is recorded for review.

Emails are queued in `email_outbox` in the same transaction as the record. A worker must still be written to send them.

## Planned modules
| Module | Builds on |
|---|---|
| Registration, login, email verification, profile | new `users` and `sessions` tables |
| Membership approval | `membership_applications.status` |
| Donation history, receipts | `donations.receipt_no` |
| Admin, roles, audit log | new `roles`, `audit_logs` tables; separate admin origin |
| Gallery manager | replace `frontend/src/lib/gallery.ts` with a query; S3 uploads |
