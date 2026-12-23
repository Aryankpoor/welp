import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import AdminPasskeySignIn from "@/app/components/AdminPasskeySignIn";
import { getAdminSession } from "@/lib/admin-session";
import SqlConsole from "./sql-console";

export const dynamic = "force-dynamic";

export default async function AdminQueryPage() {
  const admin = await getAdminSession(headers());
  if (!admin) notFound();
  const fresh = Date.now() - admin.verifiedAt.getTime() <= 5 * 60_000;

  return (
    <main className="workspace-page">
      <Link href="/admin" className="text-sm underline">Back to admin panel</Link>
      <h1 className="page-title mt-4">Reporting SQL console</h1>
      {fresh ? <SqlConsole /> : (
        <>
          <p className="page-description">Verify with your passkey to open the query console.</p>
          <AdminPasskeySignIn />
        </>
      )}
    </main>
  );
}
