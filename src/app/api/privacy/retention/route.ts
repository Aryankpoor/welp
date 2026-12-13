import { NextRequest, NextResponse } from "next/server";
import { getProofRetentionDays, getUserNotifications, getUserProofsWithInvoices, markProofRetentionNoticeSent, resetProofRetentionNotices, saveProofRetentionDays } from "@/app/db/actions";
import { getAuthenticatedUser } from "@/lib/require-user";
import { createAndEmailRetentionNotice } from "@/lib/retention-notifications";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  try {
    const [retentionDays, notifications] = await Promise.all([
      getProofRetentionDays(user.id), getUserNotifications(user.id),
    ]);
    return NextResponse.json({ retentionDays, notifications });
  } catch (error) {
    console.error("Unable to load privacy settings", error);
    return NextResponse.json({ message: "Privacy settings could not be loaded." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  try {
    const body = await req.json();
    const days = body.retentionDays === null ? null : Number(body.retentionDays);
    if (days !== null && (!Number.isInteger(days) || days < 3 || days > 1825)) {
      return NextResponse.json({ message: "Choose 3 to 1,825 days, or no automatic expiry." }, { status: 400 });
    }
    await saveProofRetentionDays(user.id, days);
    await resetProofRetentionNotices(user.id, days);
    if (days !== null && days <= 5) {
      const proofs = await getUserProofsWithInvoices(user.id);
      if (proofs.length) {
        const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
        await createAndEmailRetentionNotice({
          id: `proof-policy-${user.id}-${Date.now()}`, userId: user.id, kind: "proofs_expiring",
          message: `${proofs.length} uploaded payment proof file${proofs.length === 1 ? " is" : "s are"} now scheduled to expire on or after ${new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" }).format(expiresAt)} under your updated retention setting. Extend retention in Settings if you need to keep them longer.`,
        });
        await Promise.all(proofs.map(({ proof }) => markProofRetentionNoticeSent(proof.id)));
      }
    }
    return NextResponse.json({ message: "Proof retention preference saved.", retentionDays: days });
  } catch (error) {
    console.error("Unable to save privacy settings", error);
    return NextResponse.json({ message: "Privacy settings could not be saved." }, { status: 500 });
  }
}
