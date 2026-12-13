-- Keep UPI visibility preference for the creator and snapshot it on each invoice.
ALTER TABLE bank_info ADD COLUMN IF NOT EXISTS show_upi_id_on_invoice boolean NOT NULL DEFAULT true;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS show_upi_id boolean NOT NULL DEFAULT true;
