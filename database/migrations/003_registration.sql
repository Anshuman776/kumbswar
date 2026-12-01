ALTER TABLE membership_applications DROP CONSTRAINT membership_applications_status_check;
UPDATE membership_applications SET status = 'submitted' WHERE status = 'pending';
ALTER TABLE membership_applications
  ALTER COLUMN status SET DEFAULT 'submitted',
  ADD CHECK (status IN ('draft', 'submitted', 'payment_pending', 'under_review', 'approved', 'rejected', 'suspended')),
  ADD COLUMN access_token_hash bytea UNIQUE,
  ADD COLUMN consent_version text,
  ADD COLUMN consented_at timestamptz;

-- The fee is data, never code. Exactly one fee can be current.
CREATE TABLE membership_fees (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  amount_paise integer NOT NULL CHECK (amount_paise >= 100),
  current      boolean NOT NULL DEFAULT true,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX membership_fees_one_current ON membership_fees (current) WHERE current;

-- Photographs and identity documents are stored separately, encrypted by the application.
CREATE TABLE member_photos (
  application_id uuid PRIMARY KEY REFERENCES membership_applications ON DELETE CASCADE,
  mime           text NOT NULL,
  encrypted      bytea NOT NULL,
  created_at     timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE identity_documents (
  application_id uuid PRIMARY KEY REFERENCES membership_applications ON DELETE CASCADE,
  mime           text NOT NULL,
  encrypted      bytea NOT NULL,
  delete_after   timestamptz NOT NULL DEFAULT now() + interval '90 days',
  created_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON identity_documents (delete_after);

-- One payment (one Razorpay order) per application, so nobody can pay twice.
CREATE TABLE membership_payments (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id      uuid NOT NULL UNIQUE REFERENCES membership_applications,
  amount_paise        integer NOT NULL CHECK (amount_paise >= 100),
  currency            text NOT NULL DEFAULT 'INR',
  -- 'successful' and 'refunded' are only ever set by a signature-verified webhook.
  status              text NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'pending', 'successful', 'failed', 'refunded')),
  razorpay_order_id   text UNIQUE,
  razorpay_payment_id text UNIQUE,
  paid_at             timestamptz,
  created_at          timestamptz NOT NULL DEFAULT now(),
  CHECK (status NOT IN ('successful', 'refunded') OR razorpay_payment_id IS NOT NULL)
);

CREATE TABLE audit_logs (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor      text NOT NULL,
  action     text NOT NULL,
  entity_id  text,
  created_at timestamptz NOT NULL DEFAULT now()
);
