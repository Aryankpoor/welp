import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/app/db";
import { adminPasskeySession } from "@/app/db/schema";

export async function getAdminSession(headers: Headers) {
  const target = process.env.WELP_ADMIN_USER_ID;
  if (!target || process.env.WELP_ADMIN_ENROLLMENT_USER_ID) return null;

  const result = await auth.api.getSession({ headers, query: { disableCookieCache: true } });
  if (result?.user.id !== target || !result.user.emailVerified) return null;

  const [verification] = await db.select({ verifiedAt: adminPasskeySession.verifiedAt })
    .from(adminPasskeySession)
    .where(eq(adminPasskeySession.sessionId, result.session.id));

  return verification ?? null;
}
