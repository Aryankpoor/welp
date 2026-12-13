import { eq } from "drizzle-orm";
import { Resend } from "resend";
import { db } from "@/app/db";
import { user } from "@/app/db/schema";
import { createUserNotification, markNotificationEmailSent } from "@/app/db/actions";

export async function createAndEmailRetentionNotice(input: { id: string; userId: string; kind: string; message: string }) {
  const notice = await createUserNotification({ id: input.id, user_id: input.userId, kind: input.kind, message: input.message });
  if (!notice || !process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) return;
  const [recipient] = await db.select({ email: user.email, name: user.name }).from(user).where(eq(user.id, input.userId)).limit(1);
  if (!recipient?.email) return;
  const resend = new Resend(process.env.RESEND_API_KEY);
  const settingsUrl = `${process.env.NEXT_PUBLIC_APP_URL || "https://welp.co.in"}/settings`;
  const result = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL,
    to: recipient.email,
    subject: input.kind === "proofs_expiring" ? "A Welp payment proof is nearing expiry" : "A Welp payment proof was deleted",
    text: `Hi ${recipient.name},\n\n${input.message}\n\nManage proof retention in your Welp Settings: ${settingsUrl}\n\nWelp`,
  });
  if (!result.error) await markNotificationEmailSent(input.id);
  else console.error("Retention notice email failed", { id: input.id, error: result.error });
}
