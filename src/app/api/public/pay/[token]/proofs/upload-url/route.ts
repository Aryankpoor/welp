import { randomUUID } from "node:crypto";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { NextRequest, NextResponse } from "next/server";
import { createInvoiceProof, getInvoiceByPaymentToken, getInvoiceProofs } from "@/app/db/actions";
import { getR2Bucket, getR2Client, isR2Configured } from "@/lib/r2";
import { checkRequestRateLimit } from "@/lib/request-rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
const maxFileSize = 10 * 1024 * 1024;
const maxProofs = 5;

export async function POST(req: NextRequest, { params }: { params: { token: string } }) {
  try {
    const rate = await checkRequestRateLimit({ request: req, scope: "public-proof-upload", identity: params.token, combineIdentityWithIp: true, limit: 15, windowSeconds: 60 * 60 });
    if (!rate.allowed) return NextResponse.json({ message: "Too many upload attempts. Please try again later." }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
    if (!isR2Configured()) return NextResponse.json({ message: "Secure proof uploads are being configured. Please contact the invoice sender." }, { status: 503 });
    if (!/^[0-9a-f-]{36}$/i.test(params.token)) return NextResponse.json({ message: "Payment page not found." }, { status: 404 });
    const invoice = await getInvoiceByPaymentToken(params.token);
    if (!invoice) return NextResponse.json({ message: "Payment page not found." }, { status: 404 });

    const body = await req.json();
    const fileName = typeof body.fileName === "string" ? body.fileName.trim().replace(/[\\/\u0000-\u001f]/g, "_").slice(0, 160) : "";
    const contentType = typeof body.contentType === "string" ? body.contentType.toLowerCase() : "";
    const fileSize = Number(body.fileSize);
    if (!fileName || !allowedTypes.has(contentType) || !Number.isInteger(fileSize) || fileSize < 1 || fileSize > maxFileSize) {
      return NextResponse.json({ message: "Attach a JPG, PNG, WEBP, or PDF file up to 10 MB." }, { status: 400 });
    }

    const proofs = await getInvoiceProofs(invoice.id);
    const pendingAfter = new Date(Date.now() - 10 * 60 * 1000);
    const activeProofs = proofs.filter((proof) => proof.uploaded || new Date(proof.created_at).getTime() >= pendingAfter.getTime());
    if (activeProofs.length >= maxProofs) {
      return NextResponse.json({ message: `A maximum of ${maxProofs} proof files can be attached.` }, { status: 400 });
    }

    const objectKey = `pending/payment-proofs/${invoice.id}/${randomUUID()}`;
    const client = getR2Client();
    const uploadUrl = await getSignedUrl(client, new PutObjectCommand({
      Bucket: getR2Bucket(),
      Key: objectKey,
      ContentType: contentType,
      ContentLength: fileSize,
    }), { expiresIn: 300 });
    const proof = await createInvoiceProof({
      invoice_id: invoice.id,
      object_key: objectKey,
      file_name: fileName,
      content_type: contentType,
      file_size: fileSize,
      ai_review_consent: false,
    });
    return NextResponse.json({ proofId: proof.id, uploadUrl, contentType }, { status: 201 });
  } catch (error) {
    console.error("Unable to prepare proof upload", error);
    return NextResponse.json({ message: "Could not prepare the secure upload." }, { status: 500 });
  }
}
