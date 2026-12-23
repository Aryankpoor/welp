import { neon } from "@neondatabase/serverless";

export const reportingViews = [
  "guest_invoice_counts", "signed_in_invoice_counts", "invoice_overview",
  "users_by_country", "monthly_growth",
] as const;

type ReportingView = typeof reportingViews[number];

export function reportingConnection() {
  const url = process.env.WELP_REPORTING_DATABASE_URL;
  if (!url) throw new Error("Reporting database is not configured.");
  return neon(url);
}

export async function readReportingView(view: ReportingView) {
  const sql = reportingConnection();
  return sql("SELECT * FROM welp_reporting." + view, []);
}
