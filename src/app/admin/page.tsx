import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getAdminSession } from "@/lib/admin-session";
import { reports, runAdminReport } from "@/lib/admin-reporting";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await getAdminSession(headers()))) notFound();
  const counts = await Promise.allSettled([runAdminReport("guest"), runAdminReport("workspace")]);

  return (
    <main className="workspace-page">
      <h1 className="page-title">Welp admin</h1>
      <p className="page-description">Invoice activity by UTC calendar period. Weeks start Monday.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {Object.entries(reports).map(([key, report], index) => {
          const result = counts[index];
          return (
            <section key={key} className="surface-panel p-6">
              <h2 className="font-semibold">{report.title}</h2>
              {result.status === "fulfilled" ? (
                <dl className="mt-4 grid grid-cols-3 gap-3">
                  {Object.entries(result.value).map(([period, value]) => (
                    <div key={period}>
                      <dt className="text-sm capitalize text-muted-foreground">{period.replace("_", " ")}</dt>
                      <dd className="mt-1 text-xl">{String(value)}</dd>
                    </div>
                  ))}
                </dl>
              ) : <p className="mt-4 text-sm">Reporting data is unavailable.</p>}
            </section>
          );
        })}
      </div>
      <Link href="/admin/query" className="mt-6 inline-flex border border-border px-4 py-2 hover:bg-secondary">Reporting query console</Link>
    </main>
  );
}
