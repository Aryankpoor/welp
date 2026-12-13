CREATE TABLE IF NOT EXISTS proof_retention_settings (
  user_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  proof_retention_days integer DEFAULT 365,
  updated_at timestamp NOT NULL DEFAULT now(),
  CONSTRAINT proof_retention_days_range CHECK (proof_retention_days IS NULL OR proof_retention_days BETWEEN 3 AND 1825)
);

CREATE TABLE IF NOT EXISTS user_notifications (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  kind text NOT NULL,
  message text NOT NULL,
  created_at timestamp NOT NULL DEFAULT now(),
  read_at timestamp,
  email_sent_at timestamp
);
CREATE INDEX IF NOT EXISTS user_notifications_user_created_idx ON user_notifications(user_id, created_at DESC);

ALTER TABLE payment_proofs ADD COLUMN IF NOT EXISTS retention_notice_sent_at timestamp;
ALTER TABLE payment_proofs ADD COLUMN IF NOT EXISTS retention_expires_at timestamp;
