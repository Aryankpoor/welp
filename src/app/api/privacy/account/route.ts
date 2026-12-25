import { removeNewsletterContact } from "@/lib/newsletter";
import { accountSender, supportAddress } from "@/lib/mail-addresses";
import { DeleteObjectsCommand } from "@aws-sdk/client-s3";
import { eq, inArray } from "drizzle-orm";
import { Resend } from "resend";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/app/db";
import { bankInfoTable, customersTable, invoicesTable, paymentProofsTable, user, verification } from "@/app/db/schema";
import { getAuthenticatedUser } from "@/lib/require-user";
import { getR2Bucket, getR2Client, isR2Configured } from "@/lib/r2";

const configuredSender = accountSender();

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function DELETE(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json({ message: "This request could not be accepted." }, { status: 403 });
  }
  const currentUser = await getAuthenticatedUser(request.headers);
  if (!currentUser) return NextResponse.json({ message: "Sign in again to delete your account." }, { status: 401 });

  try {
    const [profile] = await db.select({ id: user.id, name: user.name, email: user.email }).from(user).where(eq(user.id, currentUser.id)).limit(1);
    if (!profile) return NextResponse.json({ message: "This account is already deleted." }, { status: 404 });

    const ownedInvoices = await db.select({ id: invoicesTable.id }).from(invoicesTable).where(eq(invoicesTable.owner_id, currentUser.id));
    const invoiceIds = ownedInvoices.map((invoice) => invoice.id);
    const proofs = invoiceIds.length
      ? await db.select({ object_key: paymentProofsTable.object_key }).from(paymentProofsTable).where(inArray(paymentProofsTable.invoice_id, invoiceIds))
      : [];
    const [bankInfo] = await db.select({ invoice_logo_object_key: bankInfoTable.invoice_logo_object_key }).from(bankInfoTable).where(eq(bankInfoTable.owner_id, currentUser.id)).limit(1);
    const storedObjects = [...proofs.map(({ object_key }) => object_key), ...(bankInfo?.invoice_logo_object_key ? [bankInfo.invoice_logo_object_key] : [])];

    try {
      await removeNewsletterContact(profile.email);
    } catch {
      return NextResponse.json({ message: "We could not remove your newsletter contact. Your account is still active. Please try again later." }, { status: 503 });
    }

    // Remove private R2 objects before their database references. If storage is
    // unavailable, keep account rows in place; a failed batch can be partial.
    if (storedObjects.length && !isR2Configured()) {
      return NextResponse.json({ message: "Private file storage is temporarily unavailable. Your account has not been deleted; please try again later." }, { status: 503 });
    }
    if (storedObjects.length) {
      const storage = getR2Client();
      const bucket = getR2Bucket();
      for (let offset = 0; offset < storedObjects.length; offset += 1000) {
        const batch = storedObjects.slice(offset, offset + 1000);
        const result = await storage.send(new DeleteObjectsCommand({
          Bucket: bucket,
          Delete: { Objects: batch.map((Key) => ({ Key })), Quiet: false },
        }));
        if (result.Errors?.length) throw new Error(`R2 could not delete ${result.Errors.length} private proof object(s)`);
      }
    }

    await db.transaction(async (tx) => {
      // App tables use owner ids without foreign keys, so delete them explicitly.
      // Invoice deletion cascades to payment-proof metadata; auth-related rows,
      // notifications, and retention settings cascade from the user row.
      await tx.delete(invoicesTable).where(eq(invoicesTable.owner_id, currentUser.id));
      await tx.delete(customersTable).where(eq(customersTable.owner_id, currentUser.id));
      await tx.delete(bankInfoTable).where(eq(bankInfoTable.owner_id, currentUser.id));
      await tx.delete(verification).where(eq(verification.identifier, profile.email));
      await tx.delete(user).where(eq(user.id, currentUser.id));
    });

    // A confirmation email is useful but must not turn a completed deletion into
    // an apparent failure if Resend is temporarily unavailable.
    if (process.env.RESEND_API_KEY && configuredSender) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: configuredSender,
          to: [profile.email],
          subject: "Your Welp account was deleted",
          text: `Hi ${profile.name},\n\nYour Welp account and its active account records have been deleted. Copies already delivered to invoice recipients and copies held in infrastructure backups or provider logs may persist under their separate retention schedules. Welp does not currently keep a separate legal archive of your account records.\n\nFor questions, email ${supportAddress()}.\n\nWelp`,
        });
      } catch {
        console.error("Account deletion confirmation email could not be delivered");
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Account deletion failed", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ message: "Account deletion did not finish. Your account may still be active, and some proof files may already have been removed. Contact support before retrying if you are unsure." }, { status: 500 });
  }
}
