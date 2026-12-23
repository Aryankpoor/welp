import Link from "next/link";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getAdminSession } from "@/lib/admin-session";
import SettingsContent from "../SettingsContent";

export default async function ProfileSettingsPage() {
  const admin = await getAdminSession(headers());
  const target = process.env.WELP_ADMIN_USER_ID ? undefined : process.env.WELP_ADMIN_ENROLLMENT_USER_ID;
  const session = target ? await auth.api.getSession({
    headers: headers(),
    query: { disableCookieCache: true },
  }) : null;

  return (
    <>
      {target && session?.user.id === target && session.user.emailVerified && (
        <div className="workspace-page pb-0">
          <Link
            href="/settings/admin-enrollment"
            className="inline-flex items-center border border-border px-4 py-2 text-sm font-medium hover:bg-secondary"
          >
            Enroll admin passkeys
          </Link>
        </div>
      )}
      {admin && (
        <div className="workspace-page pb-0">
          <Link href="/admin" className="inline-flex border border-border px-4 py-2 text-sm hover:bg-secondary">Admin panel</Link>
        </div>
      )}
      <SettingsContent section="profile" />
    </>
  );
}
