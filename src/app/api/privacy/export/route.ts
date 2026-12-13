import { GetObjectCommand } from "@aws-sdk/client-s3";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/app/db";
import { account, bankInfoTable, customersTable, invoicesTable, paymentProofsTable, proofRetentionSettings, session, user, userNotifications } from "@/app/db/schema";
import { getAuthenticatedUser } from "@/lib/require-user";
import { getR2Bucket, getR2Client, isR2Configured } from "@/lib/r2";
import { createReadablePdf, createZip } from "@/lib/privacy-export";
import { eq, inArray } from "drizzle-orm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
const maxBundleBytes = 45 * 1024 * 1024;

async function collect(userId: string) {
  const [[profile], customers, invoices, [bankInfo], [retention], notifications, authenticationMethods, sessionHistory] = await Promise.all([
    db.select({ id: user.id, name: user.name, email: user.email, nationality: user.nationality, createdAt: user.createdAt, termsAcceptedAt: user.termsAcceptedAt, termsVersion: user.termsVersion }).from(user).where(eq(user.id, userId)).limit(1),
    db.select().from(customersTable).where(eq(customersTable.owner_id, userId)),
    db.select().from(invoicesTable).where(eq(invoicesTable.owner_id, userId)),
    db.select({ account_name: bankInfoTable.account_name, account_information: bankInfoTable.account_information, upi_id: bankInfoTable.upi_id, currency: bankInfoTable.currency, invoice_logo_object_key: bankInfoTable.invoice_logo_object_key }).from(bankInfoTable).where(eq(bankInfoTable.owner_id, userId)).limit(1),
    db.select({ proof_retention_days: proofRetentionSettings.proof_retention_days, updated_at: proofRetentionSettings.updated_at }).from(proofRetentionSettings).where(eq(proofRetentionSettings.user_id, userId)).limit(1),
    db.select({ kind: userNotifications.kind, message: userNotifications.message, created_at: userNotifications.created_at, read_at: userNotifications.read_at }).from(userNotifications).where(eq(userNotifications.user_id, userId)),
    db.select({ providerId: account.providerId, accountId: account.accountId, createdAt: account.createdAt, updatedAt: account.updatedAt }).from(account).where(eq(account.userId, userId)),
    db.select({ createdAt: session.createdAt, expiresAt: session.expiresAt, ipAddress: session.ipAddress, userAgent: session.userAgent }).from(session).where(eq(session.userId, userId)),
  ]);
  const invoiceIds = invoices.map((invoice) => invoice.id);
  const paymentProofs = invoiceIds.length ? await db.select().from(paymentProofsTable).where(inArray(paymentProofsTable.invoice_id, invoiceIds)) : [];
  return { profile, customers, invoices, paymentInformation: bankInfo ?? null, retentionPreference: retention ?? { proof_retention_days: 365, updated_at: null }, notifications, authenticationMethods, sessionHistory, paymentProofs };
}

export async function GET(req: NextRequest) {
  const currentUser = await getAuthenticatedUser(req.headers);
  if (!currentUser) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  try {
    const data = await collect(currentUser.id);
    const proofBytes = data.paymentProofs.reduce((sum, proof) => sum + (proof.uploaded ? proof.file_size : 0), 0);
    const estimatedBytes = proofBytes + Buffer.byteLength(JSON.stringify(data)) + 1024 * 32 + (data.paymentInformation?.invoice_logo_object_key ? 3 * 1024 * 1024 : 0);
    const estimatedSeconds = Math.max(2, Math.ceil(estimatedBytes / (5 * 1024 * 1024)) * 2 + data.paymentProofs.length);
    return NextResponse.json({ estimatedBytes, estimatedSeconds, proofCount: data.paymentProofs.filter((proof) => proof.uploaded).length });
  } catch (error) {
    console.error("Unable to estimate privacy export", error);
    return NextResponse.json({ message: "Export estimate could not be prepared." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const currentUser = await getAuthenticatedUser(req.headers);
  if (!currentUser) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  try {
    const data = await collect(currentUser.id);
    const proofFiles: Array<{ name: string; data: Buffer }> = [];
    let totalBytes = Buffer.byteLength(JSON.stringify(data));
    if ((data.paymentProofs.some((proof) => proof.uploaded) || data.paymentInformation?.invoice_logo_object_key) && !isR2Configured()) {
      return NextResponse.json({ message: "Private file storage is temporarily unavailable; try again later." }, { status: 503 });
    }
    const client = isR2Configured() ? getR2Client() : null;
    for (const proof of data.paymentProofs.filter((item) => item.uploaded)) {
      const object = await client!.send(new GetObjectCommand({ Bucket: getR2Bucket(), Key: proof.object_key }));
      const bytes = await object.Body?.transformToByteArray();
      if (!bytes) throw new Error(`Could not retrieve proof ${proof.id}`);
      totalBytes += bytes.byteLength;
      if (totalBytes > maxBundleBytes) return NextResponse.json({ message: "This export is larger than the current online export limit (45 MB). Contact support for help preparing it." }, { status: 413 });
      proofFiles.push({ name: `payment-proofs/invoice-${proof.invoice_id}/${proof.file_name.replace(/[\\/\u0000-\u001f]/g, "_")}`, data: Buffer.from(bytes) });
    }
    if (data.paymentInformation?.invoice_logo_object_key) {
      const object = await client!.send(new GetObjectCommand({ Bucket: getR2Bucket(), Key: data.paymentInformation.invoice_logo_object_key }));
      const bytes = await object.Body?.transformToByteArray();
      if (!bytes) throw new Error("Could not retrieve invoice logo");
      totalBytes += bytes.byteLength;
      if (totalBytes > maxBundleBytes) return NextResponse.json({ message: "This export is larger than the current online export limit (45 MB). Contact support for help preparing it." }, { status: 413 });
      const extension = object.ContentType === "image/jpeg" ? "jpg" : object.ContentType === "image/webp" ? "webp" : object.ContentType === "image/gif" ? "gif" : object.ContentType?.includes("icon") ? "ico" : "png";
      proofFiles.push({ name: `branding/invoice-logo.${extension}`, data: Buffer.from(bytes) });
    }
    const reportLines = [
      `Generated: ${new Date().toISOString()}`, "", "ACCOUNT", `Name: ${data.profile?.name ?? ""}`, `Email: ${data.profile?.email ?? ""}`,
      `Nationality: ${data.profile?.nationality ?? "Not provided"}`, `Account created: ${data.profile?.createdAt?.toISOString?.() ?? ""}`,
      `Terms accepted: ${data.profile?.termsAcceptedAt?.toISOString?.() ?? "Not recorded"}`, `Terms version: ${data.profile?.termsVersion ?? "Not recorded"}`, "",
      "PAYMENT INFORMATION", `Account name: ${data.paymentInformation?.account_name ?? "Not provided"}`, `Currency: ${data.paymentInformation?.currency ?? "Not provided"}`,
      `UPI ID: ${data.paymentInformation?.upi_id ?? "Not provided"}`, `Account information: ${data.paymentInformation?.account_information ?? "Not provided"}`, `Custom invoice logo: ${data.paymentInformation?.invoice_logo_object_key ? "Included in branding/invoice-logo.*" : "Not set"}`, "",
      `PROOF RETENTION: ${data.retentionPreference.proof_retention_days === null ? "No automatic expiry" : `${data.retentionPreference.proof_retention_days ?? 365} days`}`,
      `AUTHENTICATION METHODS (${data.authenticationMethods.length})`, ...data.authenticationMethods.map((method) => `${method.providerId}: ${method.accountId} (linked ${method.createdAt.toISOString()})`), "",
      `SESSION HISTORY (${data.sessionHistory.length})`, ...data.sessionHistory.map((item) => `${item.createdAt.toISOString()} | expires ${item.expiresAt.toISOString()} | IP ${item.ipAddress ?? "not recorded"} | device ${item.userAgent ?? "not recorded"}`), "",
      `CUSTOMERS (${data.customers.length})`, ...data.customers.map((item) => `#${item.id} ${item.name} | ${item.email} | ${item.address} | added ${item.created_at?.toISOString?.() ?? "date unavailable"}`), "",
      `INVOICES (${data.invoices.length})`, ...data.invoices.flatMap((item) => [`${item.title} | invoice #${item.id} | ${item.currency}${item.total_amount} | received ${item.currency}${item.amount_received} | status ${item.payment_status} | due ${item.due_date ?? "not set"} | created ${item.created_at?.toISOString?.() ?? "date unavailable"}`, `Items: ${item.items}`]), "",
      `PAYMENT PROOF FILES (${data.paymentProofs.filter((item) => item.uploaded).length})`,
      ...data.paymentProofs.filter((item) => item.uploaded).map((item) => `Invoice #${item.invoice_id}: ${item.file_name} (${item.content_type}, ${item.file_size} bytes), uploaded ${item.created_at.toISOString()}`),
      "", "This export contains account and billing information stored in Welp, including session metadata and IP addresses where recorded. It does not include passwords, authentication tokens, session tokens, or internal credentials.",
    ];
    const report = createReadablePdf("Welp account data export", reportLines);
    const archive = createZip([
      { name: "data.json", data: Buffer.from(JSON.stringify({ ...data, paymentInformation: data.paymentInformation ? (({ invoice_logo_object_key, ...paymentInformation }) => ({ ...paymentInformation, invoiceLogoIncluded: Boolean(invoice_logo_object_key) }))(data.paymentInformation) : null, paymentProofs: data.paymentProofs.map(({ object_key, ...proof }) => proof) }, null, 2)) },
      { name: "report.pdf", data: report },
      { name: "README.txt", data: Buffer.from("Welp data export. See report.pdf for a readable summary and data.json for structured records. Uploaded proof files are in payment-proofs/.") },
      ...proofFiles,
    ]);
    if (archive.byteLength > maxBundleBytes) return NextResponse.json({ message: "This export is larger than the current online export limit (45 MB). Contact support for help preparing it." }, { status: 413 });
    return new Response(archive, { headers: {
      "Content-Type": "application/zip", "Content-Length": String(archive.byteLength),
      "Content-Disposition": `attachment; filename="welp-data-export-${new Date().toISOString().slice(0, 10)}.zip"`,
      "Cache-Control": "private, no-store, max-age=0", "X-Content-Type-Options": "nosniff",
    } });
  } catch (error) {
    console.error("Unable to create privacy export", error);
    return NextResponse.json({ message: "The export could not be prepared. Please try again." }, { status: 500 });
  }
}
