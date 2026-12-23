import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import AdminPasskeySignIn from "@/app/components/AdminPasskeySignIn";
import { getAdminSession } from "@/lib/admin-session";
import { reports, runAdminReport } from "@/lib/admin-reporting";

export const dynamic = "force-dynamic";

export default async function AdminQueryPage({ searchParams }: { searchParams: { report?: string } }) {
  const admin = await getAdminSession(headers());
  if (!admin) notFound();
  const report = searchParams.report === "guest" || searchParams.report === "workspace" ? searchParams.report : null;
  const fresh = Date.now() - admin.verifiedAt.getTime() <= 5 * 60_000;
  let result: Record<string, unknown> | null = null;
  let unavailable = false;
  if (fresh && report) {
    try {
      result = await runAdminReport(report);
      console.info("Admin reporting query", report);
    } catch {
      unavailable = true;
    }
  }

  return (
    <main className="workspace-page">
      <Link href="/admin" className="text-sm underline">Back to admin panel</Link>
      <h1 className="page-title mt-4">Reporting query console</h1>
      {fresh ? (
        <>
          <p className="page-description">Run an approved query against a reporting view.</p>
          <form className="mt-6 flex flex-wrap items-center gap-3">
            <label htmlFor="report">Reporting view</label>
            <select id="report" name="report" defaultValue={report ?? "guest"} className="border border-border bg-background p-2">
              <option value="guest">Guest invoice counts</option>
              <option value="workspace">Signed-in invoice counts</option>
            </select>
            <button className="border border-border px-4 py-2" type="submit">Run query</button>
          </form>
          {report && <pre className="mt-6 overflow-auto border border-border p-4">{reports[report].query}</pre>}
          {unavailable && <p className="mt-4" role="status">Reporting data is unavailable.</p>}
          {result && <pre className="mt-4 overflow-auto border border-border p-4">{JSON.stringify(result, null, 2)}</pre>}
        </>
      ) : (
        <>
          <p className="page-description">Sign in with your passkey again to open the query console.</p>
          <AdminPasskeySignIn />
        </>
      )}
    </main>
  );
}
