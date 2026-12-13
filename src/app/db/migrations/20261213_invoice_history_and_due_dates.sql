-- Safe additive schema change for invoice tracking and optional due dates.
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS due_date date;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS invoice_sent_at timestamp;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS downloaded_at timestamp;

-- Give older invoices a private recipient page so non-UPI customers can attach proof.
-- Existing UPI payment tokens are preserved.
UPDATE invoices
SET payment_token = gen_random_uuid()::text
WHERE payment_token IS NULL;
