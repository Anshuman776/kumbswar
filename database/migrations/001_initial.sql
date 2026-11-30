CREATE TABLE membership_applications (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  mobile      text NOT NULL,
  email       text NOT NULL,
  address     text NOT NULL,
  seva_area   text NOT NULL,
  message     text,
  status      text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON membership_applications (status, created_at DESC);

CREATE TABLE contact_messages (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  mobile      text NOT NULL,
  email       text,
  message     text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE SEQUENCE donation_receipt_seq;

CREATE TABLE donations (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category            text NOT NULL,
  amount_paise        integer NOT NULL CHECK (amount_paise > 0),
  currency            text NOT NULL DEFAULT 'INR',
  donor_name          text NOT NULL,
  mobile              text NOT NULL,
  email               text NOT NULL,
  message             text,
  -- 'paid' and 'refunded' are only ever set by a signature-verified webhook.
  status              text NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'failed', 'paid', 'refunded')),
  razorpay_order_id   text UNIQUE,
  razorpay_payment_id text UNIQUE,
  receipt_no          bigint UNIQUE,
  paid_at             timestamptz,
  created_at          timestamptz NOT NULL DEFAULT now(),
  CHECK (status NOT IN ('paid', 'refunded') OR (razorpay_payment_id IS NOT NULL AND receipt_no IS NOT NULL))
);
CREATE INDEX ON donations (status, created_at DESC);

-- One row per processed webhook delivery; the key makes retries harmless.
CREATE TABLE payment_webhook_events (
  event_id    text PRIMARY KEY,
  event_type  text NOT NULL,
  outcome     text NOT NULL,
  payload     jsonb NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now()
);

-- Written in the same transaction as the record it concerns; sent by a worker later.
CREATE TABLE email_outbox (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template    text NOT NULL,
  recipient   text NOT NULL,
  data        jsonb NOT NULL,
  attempts    integer NOT NULL DEFAULT 0,
  sent_at     timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON email_outbox (created_at) WHERE sent_at IS NULL;
