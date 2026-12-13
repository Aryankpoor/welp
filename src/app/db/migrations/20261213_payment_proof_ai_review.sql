-- Persist optional consent and cautious AI review metadata for payment proofs.
ALTER TABLE payment_proofs
  ADD COLUMN IF NOT EXISTS ai_review_consent boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS ai_review_status text NOT NULL DEFAULT 'not_requested',
  ADD COLUMN IF NOT EXISTS ai_review_result text,
  ADD COLUMN IF NOT EXISTS ai_reviewed_at timestamp;
