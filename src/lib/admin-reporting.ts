import { neon } from "@neondatabase/serverless";

export const reports = {
  guest: {
    title: "Guest invoice previews",
    query: "SELECT daily, weekly, all_time FROM welp_reporting.guest_invoice_counts",
  },
  workspace: {
    title: "Signed-in invoices",
    query: "SELECT daily, weekly, monthly FROM welp_reporting.signed_in_invoice_counts",
  },
} as const;

export async function runAdminReport(report: keyof typeof reports) {
  const url = process.env.WELP_REPORTING_DATABASE_URL;
  if (!url) throw new Error("Reporting database is not configured.");
  const sql = neon(url);
  const [row] = await sql(reports[report].query, []);
  return row ?? {};
}
