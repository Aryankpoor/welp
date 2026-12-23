import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { count, eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/app/db";
import { passkey } from "@/app/db/schema";
import EnrollPasskey from "./enroll-passkey";

export default async function AdminEnrollmentPage() {
  const target = process.env.WELP_ADMIN_ENROLLMENT_USER_ID;
  if (!target || process.env.WELP_ADMIN_USER_ID) notFound();
  const session = await auth.api.getSession({
    headers: headers(),
    query: { disableCookieCache: true },
  });
  if (session?.user.id !== target || !session.user.emailVerified) notFound();

  const [saved] = await db.select({ total: count() })
    .from(passkey)
    .where(eq(passkey.userId, target));

  return (
    <main className="workspace-page max-w-2xl">
      <h1 className="page-title">Admin passkey enrollment</h1>
      <p className="page-description">Add a primary passkey and a backup on a separate device or security key.</p>
      <p className="mt-6">Passkeys enrolled: {saved.total}</p>
      <EnrollPasskey />
    </main>
  );
}
