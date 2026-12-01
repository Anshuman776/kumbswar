-- NULL period means lifetime membership.
ALTER TABLE membership_fees ADD COLUMN period_months integer CHECK (period_months BETWEEN 1 AND 120);

ALTER TABLE membership_payments
  DROP CONSTRAINT membership_payments_application_id_key,
  ADD COLUMN kind text NOT NULL DEFAULT 'joining' CHECK (kind IN ('joining', 'renewal')),
  ADD COLUMN period_months integer CHECK (period_months BETWEEN 1 AND 120),
  ADD CHECK (kind = 'joining' OR period_months IS NOT NULL);
CREATE UNIQUE INDEX membership_payments_one_joining ON membership_payments (application_id) WHERE kind = 'joining';
-- At most one unpaid renewal at a time, so a double click cannot create two orders.
CREATE UNIQUE INDEX membership_payments_one_open_renewal ON membership_payments (application_id)
  WHERE kind = 'renewal' AND status IN ('not_started', 'pending', 'failed');
CREATE INDEX ON membership_payments (application_id);

-- A row exists only after approval; without one nobody can log in.
CREATE SEQUENCE member_no_seq;
CREATE TABLE members (
  application_id uuid PRIMARY KEY REFERENCES membership_applications,
  member_no      text NOT NULL UNIQUE DEFAULT 'KMD-' || lpad(nextval('member_no_seq')::text, 5, '0'),
  email          text NOT NULL UNIQUE CHECK (email = lower(email)),
  password_hash  text,
  starts_at      timestamptz NOT NULL DEFAULT now(),
  expires_at     timestamptz,
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE member_sessions (
  token_hash     bytea PRIMARY KEY,
  application_id uuid NOT NULL REFERENCES members ON DELETE CASCADE,
  expires_at     timestamptz NOT NULL,
  created_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON member_sessions (application_id);

CREATE TABLE password_tokens (
  token_hash     bytea PRIMARY KEY,
  application_id uuid NOT NULL REFERENCES members ON DELETE CASCADE,
  expires_at     timestamptz NOT NULL
);

CREATE TABLE login_failures (
  id    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email text NOT NULL,
  at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON login_failures (email, at);
