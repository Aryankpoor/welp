import { accountSender } from "@/lib/mail-addresses";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { and, eq } from "drizzle-orm";
import { db } from "@/app/db";
import { invoicesTable, paymentProofsTable, proofRetentionSettings, user } from "@/app/db/schema";
import { createUserNotification, deleteUploadedProofRecord, getPendingNotificationEmails, markNotificationEmailSent, markProofRetentionNoticeSent } from "@/app/db/actions";
import { getR2Bucket, getR2Client, isR2Configured } from "@/lib/r2";

const configuredSender = accountSender();

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const retentionMs = (days: number) => days * 24 * 60 * 60 * 1000;
const isoDate = (date: Date) => new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" }).format(date);

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }
  if (!isR2Configured()) return NextResponse.json({ message: "Private file storage is not configured." }, { status: 503 });
  const now = Date.now();
  const policies = await db.select({ userId: user.id, configuredUserId: proofRetentionSettings.user_id, days: proofRetentionSettings.proof_retention_days })
    .from(user).leftJoin(proofRetentionSettings, eq(user.id, proofRetentionSettings.user_id));
  let warned = 0;
  let deleted = 0;
  const storage = getR2Client();

  for (const policy of policies) {
    const retentionDays = policy.configuredUserId === null ? 365 : policy.days;
    if (retentionDays === null) continue;
    const proofs = await db.select({ proof: paymentProofsTable })
      .from(paymentProofsTable).innerJoin(invoicesTable, eq(paymentProofsTable.invoice_id, invoicesTable.id))
      .where(and(eq(invoicesTable.owner_id, policy.userId), eq(paymentProofsTable.uploaded, true)));
    for (const { proof } of proofs) {
      try {
        const expiresAt = proof.retention_expires_at ?? new Date(proof.created_at.getTime() + retentionMs(retentionDays));
        if (expiresAt.getTime() <= now) {
          // Keep metadata until R2 deletion succeeds; deleting an already-missing object is idempotent.
          await storage.send(new DeleteObjectCommand({ Bucket: getR2Bucket(), Key: proof.object_key }));
          await createUserNotification({
            id: `proof-expired-${proof.id}-${expiresAt.getTime()}`, user_id: policy.userId, kind: "proofs_deleted",
            message: `Payment proof “${proof.file_name}” was deleted on ${isoDate(new Date(now))} according to your retention setting.`,
          });
          await deleteUploadedProofRecord(proof.id);
          deleted++;
        } else if (expiresAt.getTime() - now <= 5 * 24 * 60 * 60 * 1000 && expiresAt.getTime() - now > 3 * 24 * 60 * 60 * 1000 && !proof.retention_notice_sent_at) {
          const notification = await createUserNotification({
            id: `proof-expiring-${proof.id}-${expiresAt.getTime()}`, user_id: policy.userId, kind: "proofs_expiring",
            message: `Payment proof “${proof.file_name}” is scheduled to expire on ${isoDate(expiresAt)} under your retention setting. Extend retention in Settings if you need to keep it longer.`,
          });
          await markProofRetentionNoticeSent(proof.id);
          if (notification) warned++;
        }
      } catch (error) {
        console.error("Retention task could not process proof", { proofId: proof.id, error });
      }
    }
  }

  let emailed = 0;
  const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
  const settingsUrl = `${process.env.NEXT_PUBLIC_APP_URL || "https://welp.co.in"}/settings`;
  if (resend && configuredSender) {
    const pending = await getPendingNotificationEmails();
    for (const notification of pending) {
      const [recipient] = await db.select({ email: user.email, name: user.name }).from(user).where(eq(user.id, notification.user_id)).limit(1);
      if (!recipient?.email) continue;
      const result = await resend.emails.send({
        from: configuredSender,
        to: recipient.email,
        subject: notification.kind === "proofs_expiring" ? "A Welp payment proof is nearing expiry" : "A Welp payment proof was deleted",
        text: `Hi ${recipient.name},\n\n${notification.message}\n\nManage proof retention in your Welp Settings: ${settingsUrl}\n\nWelp`,
      });
      if (!result.error) { await markNotificationEmailSent(notification.id); emailed++; }
      else console.error("Retention notification email failed", { id: notification.id, error: result.error });
    }
  }
  return NextResponse.json({ ok: true, warned, deleted, emailed });
}
