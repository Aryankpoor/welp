-- Preserve each invoice's currency even when the creator later changes settings.
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS currency text;

-- Existing invoices are backfilled from the creator's saved currency; older invoices
-- cannot recover a historical preference that was never stored with the invoice.
UPDATE invoices AS invoice
SET currency = COALESCE((
  SELECT bank_info.currency
  FROM bank_info
  WHERE bank_info.owner_id = invoice.owner_id
  LIMIT 1
), '$')
WHERE invoice.currency IS NULL;

ALTER TABLE invoices ALTER COLUMN currency SET DEFAULT '$';
ALTER TABLE invoices ALTER COLUMN currency SET NOT NULL;
