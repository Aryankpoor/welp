-- Apply explicitly before enabling the admin dashboard.
-- UTC calendar periods. Weeks start on Monday.
CREATE SCHEMA IF NOT EXISTS welp_reporting;

CREATE OR REPLACE VIEW welp_reporting.guest_invoice_counts AS
WITH period AS (
  SELECT (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')::date AS today,
         date_trunc('week', CURRENT_TIMESTAMP AT TIME ZONE 'UTC')::date AS week_start
)
SELECT
  COALESCE(sum(usage.generated_count) FILTER (WHERE usage.usage_date = period.today), 0) AS daily,
  COALESCE(sum(usage.generated_count) FILTER (WHERE usage.usage_date BETWEEN period.week_start AND period.today), 0) AS weekly,
  COALESCE(sum(usage.generated_count), 0) AS all_time
FROM public.guest_invoice_usage AS usage
CROSS JOIN period;

CREATE OR REPLACE VIEW welp_reporting.signed_in_invoice_counts AS
WITH period AS (
  SELECT date_trunc('day', CURRENT_TIMESTAMP AT TIME ZONE 'UTC') AS day_start,
         date_trunc('week', CURRENT_TIMESTAMP AT TIME ZONE 'UTC') AS week_start,
         date_trunc('month', CURRENT_TIMESTAMP AT TIME ZONE 'UTC') AS month_start,
         CURRENT_TIMESTAMP AT TIME ZONE 'UTC' AS utc_now
)
SELECT
  count(*) FILTER (WHERE invoice.created_at >= period.day_start) AS daily,
  count(*) FILTER (WHERE invoice.created_at >= period.week_start) AS weekly,
  count(*) FILTER (WHERE invoice.created_at >= period.month_start) AS monthly
FROM public.invoices AS invoice
CROSS JOIN period
WHERE invoice.created_at >= LEAST(period.week_start, period.month_start)
  AND invoice.created_at <= period.utc_now;

REVOKE ALL ON SCHEMA welp_reporting FROM PUBLIC;
REVOKE ALL ON welp_reporting.guest_invoice_counts, welp_reporting.signed_in_invoice_counts FROM PUBLIC;
