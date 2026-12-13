import { CopyObjectCommand, DeleteObjectCommand, GetObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { NextRequest, NextResponse } from "next/server";
import { finalizeInvoiceProofUpload, getInvoiceByPaymentToken, getInvoiceProof, getProofRetentionDays, markProofRetentionNoticeSent } from "@/app/db/actions";
import { getR2Bucket, getR2Client, isR2Configured } from "@/lib/r2";
import { isPaymentProofType } from "@/lib/proof-files";
import { createAndEmailRetentionNotice } from "@/lib/retention-notifications";
import { checkRequestRateLimit } from "@/lib/request-rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest, { params }: { params: { token: string } }) {
  try {
    const rate = await checkRequestRateLimit({ request: req, scope: "public-proof-confirm", identity: params.token, combineIdentityWithIp: true, limit: 20, windowSeconds: 60 * 60 });
    if (!rate.allowed) return NextResponse.json({ message: "Too many upload confirmation attempts. Please try again later." }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
    if (!isR2Configured()) return NextResponse.json({ message: "Secure proof uploads are being configured." }, { status: 503 });
    const invoice = await getInvoiceByPaymentToken(params.token);
    if (!invoice) return NextResponse.json({ message: "Payment page not found." }, { status: 404 });
    const proofId = Number((await req.json()).proofId);
    if (!Number.isInteger(proofId) || proofId < 1) return NextResponse.json({ message: "Invalid proof file." }, { status: 400 });
    const proof = await getInvoiceProof(proofId, invoice.id);
    if (!proof) return NextResponse.json({ message: "Proof file not found." }, { status: 404 });
    if (proof.uploaded) return NextResponse.json({ message: "Proof file is already attached." });

    const client = getR2Client();
    const head = await client.send(new HeadObjectCommand({ Bucket: getR2Bucket(), Key: proof.object_key }));
    if (head.ContentLength !== proof.file_size || head.ContentType !== proof.content_type) {
      return NextResponse.json({ message: "The uploaded file did not match its declared type or size." }, { status: 400 });
    }
    const range = await client.send(new GetObjectCommand({ Bucket: getR2Bucket(), Key: proof.object_key, Range: "bytes=0-15" }));
    const signature = await range.Body?.transformToByteArray();
    if (!signature || !isPaymentProofType(signature, proof.content_type)) {
      return NextResponse.json({ message: "This file does not appear to be a supported image or PDF." }, { status: 400 });
    }
    const finalKey = proof.object_key.replace(/^pending\//, "");
    await client.send(new CopyObjectCommand({
      Bucket: getR2Bucket(),
      Key: finalKey,
      CopySource: `${getR2Bucket()}/${proof.object_key.split("/").map(encodeURIComponent).join("/")}`,
      ContentType: proof.content_type,
      MetadataDirective: "REPLACE",
    }));
    await client.send(new DeleteObjectCommand({ Bucket: getR2Bucket(), Key: proof.object_key }));
    const retentionDays = await getProofRetentionDays(invoice.owner_id);
    const retentionExpiresAt = retentionDays === null ? null : new Date(Date.now() + retentionDays * 24 * 60 * 60 * 1000);
    await finalizeInvoiceProofUpload(proof.id, invoice.id, finalKey, undefined, retentionExpiresAt);
    if (retentionDays !== null && retentionDays <= 5) {
      const expiresAt = retentionExpiresAt!;
      await createAndEmailRetentionNotice({
        id: `proof-short-retention-${proof.id}-${expiresAt.getTime()}`, userId: invoice.owner_id, kind: "proofs_expiring",
        message: `Payment proof “${proof.file_name}” is scheduled to expire on ${new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" }).format(expiresAt)} under your retention setting. Extend retention in Settings if you need to keep it longer.`,
      });
      await markProofRetentionNoticeSent(proof.id);
    }
    return NextResponse.json({ message: "Proof attached." });
  } catch (error) {
    console.error("Unable to confirm proof upload", error);
    return NextResponse.json({ message: "Could not confirm the uploaded file." }, { status: 500 });
  }
}
