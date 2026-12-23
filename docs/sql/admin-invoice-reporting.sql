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

CREATE OR REPLACE VIEW welp_reporting.invoice_overview AS
SELECT
  (SELECT count(*) FROM public."user") AS total_users,
  (SELECT count(*) FROM public.customers) AS total_customers,
  count(*) AS total_invoices,
  count(*) FILTER (WHERE invoice_sent_at IS NOT NULL) AS sent_invoices,
  count(*) FILTER (WHERE invoice_sent_at IS NULL) AS unsent_invoices,
  count(*) FILTER (WHERE payment_status = 'paid') AS paid_invoices,
  count(*) FILTER (WHERE payment_status IS DISTINCT FROM 'paid') AS unpaid_invoices,
  count(*) FILTER (WHERE payment_status = 'partial') AS partial_invoices,
  count(*) FILTER (WHERE payment_status IS DISTINCT FROM 'paid'
    AND due_date < (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')::date) AS overdue_invoices
FROM public.invoices;

CREATE OR REPLACE VIEW welp_reporting.users_by_country AS
SELECT COALESCE(min(NULLIF(btrim(nationality), '')), 'Not specified') AS country,
       count(*) AS users
FROM public."user"
GROUP BY lower(NULLIF(btrim(nationality), ''));

CREATE OR REPLACE VIEW welp_reporting.monthly_growth AS
WITH months AS (
  SELECT generate_series(
    date_trunc('month', CURRENT_TIMESTAMP AT TIME ZONE 'UTC') - interval '11 months',
    date_trunc('month', CURRENT_TIMESTAMP AT TIME ZONE 'UTC'),
    interval '1 month'
  ) AS month
)
SELECT months.month::date AS month,
  (SELECT count(*) FROM public."user" AS u
    WHERE u."createdAt" >= months.month AND u."createdAt" < months.month + interval '1 month') AS signups,
  (SELECT count(*) FROM public.customers AS c
    WHERE c.created_at >= months.month AND c.created_at < months.month + interval '1 month') AS customers_added,
  (SELECT count(*) FROM public.invoices AS i
    WHERE i.created_at >= months.month AND i.created_at < months.month + interval '1 month') AS invoices_created
FROM months;

REVOKE ALL ON welp_reporting.invoice_overview, welp_reporting.users_by_country,
  welp_reporting.monthly_growth FROM PUBLIC;
