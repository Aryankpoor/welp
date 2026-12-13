-- Preserve existing invoices. Old paid invoices receive their full total; all
-- other existing statuses begin with no creator-recorded amount.
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS amount_received numeric NOT NULL DEFAULT 0;
UPDATE invoices SET amount_received = total_amount WHERE payment_status = 'paid' AND amount_received = 0;
DO $$ BEGIN
  ALTER TABLE invoices ADD CONSTRAINT invoices_amount_received_consistent
  CHECK (
    (payment_status = 'paid' AND amount_received = total_amount) OR
    (payment_status = 'partial' AND amount_received > 0 AND amount_received < total_amount) OR
    (payment_status NOT IN ('paid', 'partial') AND amount_received = 0)
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE bank_info ADD COLUMN IF NOT EXISTS invoice_logo_object_key text;

-- Existing users have already used Welp; only newly created accounts should
-- automatically receive the first-run walkthrough.
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS has_completed_guide boolean NOT NULL DEFAULT true;
