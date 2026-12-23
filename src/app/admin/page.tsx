import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getAdminSession } from "@/lib/admin-session";
import { readReportingView, reportingViews } from "@/lib/admin-reporting";

export const dynamic = "force-dynamic";

const totals = [
  ["total_users", "Total users"], ["total_customers", "Saved customers"],
  ["total_invoices", "Total invoices"], ["sent_invoices", "Sent invoices"],
  ["unsent_invoices", "Unsent invoices"], ["paid_invoices", "Paid invoices"],
  ["unpaid_invoices", "Not fully paid"], ["partial_invoices", "Partially paid"],
  ["overdue_invoices", "Overdue invoices"],
] as const;

function formatCount(value: unknown) {
  if (value === undefined || value === null) return "—";
  return Number(value).toLocaleString("en");
}

export default async function AdminPage() {
  if (!(await getAdminSession(headers()))) notFound();
  const [guest, workspace, overview, countries, growth] = await Promise.allSettled(
    reportingViews.map(readReportingView),
  );
  const totalRow = overview.status === "fulfilled" ? overview.value[0] : undefined;
  const rankedCountries = countries.status === "fulfilled"
    ? [...countries.value].sort((a, b) => Number(b.users) - Number(a.users) || String(a.country).localeCompare(String(b.country)))
    : null;
  const monthlyGrowth = growth.status === "fulfilled"
    ? [...growth.value].sort((a, b) => new Date(b.month).getTime() - new Date(a.month).getTime())
    : null;

  return (
    <main className="workspace-page">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="page-title">Welp admin</h1>
          <p className="page-description">Invoice, customer, and account activity. Reporting periods use UTC.</p>
        </div>
        <Link href="/admin/query" className="inline-flex border border-border px-4 py-2 hover:bg-secondary">SQL console</Link>
      </div>

      <section className="mt-6" aria-labelledby="overview-title">
        <h2 id="overview-title" className="text-lg font-semibold">Overview</h2>
        {totalRow ? (
          <dl className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-3">
            {totals.map(([key, label]) => (
              <div key={key} className="surface-panel p-4">
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-2xl">{formatCount(totalRow[key])}</dd>
              </div>
            ))}
          </dl>
        ) : <p className="mt-3 text-sm text-muted-foreground">Overview reporting view is unavailable.</p>}
        <p className="mt-3 text-sm text-muted-foreground">Unsent means Welp has no recorded email send for that invoice. Partially paid invoices also count as not fully paid.</p>
      </section>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {[
          { title: "Guest invoice previews", report: guest, periods: [["daily", "Today"], ["weekly", "This week"], ["all_time", "All time"]] },
          { title: "Signed-in invoices", report: workspace, periods: [["daily", "Today"], ["weekly", "This week"], ["monthly", "This month"]] },
        ].map(({ title, report, periods }) => (
          <section key={title} className="surface-panel p-5">
            <h2 className="font-semibold">{title}</h2>
            {report.status === "fulfilled" ? (
              <dl className="mt-4 grid grid-cols-3 gap-3">
                {periods.map(([key, label]) => (
                  <div key={key}>
                    <dt className="text-sm text-muted-foreground">{label}</dt>
                    <dd className="mt-1 text-xl">{formatCount(report.value[0]?.[key])}</dd>
                  </div>
                ))}
              </dl>
            ) : <p className="mt-3 text-sm">Reporting data is unavailable.</p>}
          </section>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[3fr_2fr]">
        <section className="surface-panel overflow-auto p-5">
          <h2 className="font-semibold">Monthly growth</h2>
          <p className="mb-4 mt-1 text-sm text-muted-foreground">New records by month over the last 12 months, including this month.</p>
          {monthlyGrowth ? (
            <table className="w-full text-left text-sm">
              <thead className="text-muted-foreground"><tr><th scope="col">Month</th><th scope="col" className="text-right">Signups</th><th scope="col" className="text-right">Customers added</th><th scope="col" className="text-right">Invoices created</th></tr></thead>
              <tbody>
                {monthlyGrowth.map(row => {
                  const date = new Date(row.month);
                  return <tr className="border-t border-border" key={date.toISOString()}><th scope="row" className="py-2 font-normal">{date.toLocaleString("en", { month: "short", year: "numeric", timeZone: "UTC" })}</th><td className="text-right">{formatCount(row.signups)}</td><td className="text-right">{formatCount(row.customers_added)}</td><td className="text-right">{formatCount(row.invoices_created)}</td></tr>;
                })}
              </tbody>
            </table>
          ) : <p className="text-sm text-muted-foreground">Growth reporting view is unavailable.</p>}
        </section>
        <section className="surface-panel p-5">
          <h2 className="mb-4 font-semibold">Users by country</h2>
          {rankedCountries?.length ? (
            <table className="w-full text-left text-sm">
              <thead className="text-muted-foreground"><tr><th scope="col">Country</th><th scope="col" className="text-right">Users</th></tr></thead>
              <tbody>{rankedCountries.map(row => <tr className="border-t border-border" key={String(row.country)}><th scope="row" className="py-2 font-normal">{String(row.country)}</th><td className="text-right">{formatCount(row.users)}</td></tr>)}</tbody>
            </table>
          ) : <p className="text-sm text-muted-foreground">{rankedCountries ? "No users recorded." : "Country reporting view is unavailable."}</p>}
        </section>
      </div>
    </main>
  );
}
