import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getUserBankInfo, updateInvoiceLogo } from "@/app/db/actions";
import { getAuthenticatedUser } from "@/lib/require-user";
import { getR2Bucket, getR2Client, isR2Configured } from "@/lib/r2";
import { isPaymentProofType } from "@/lib/proof-files";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const MAX_SIZE = 3 * 1024 * 1024;
const imageTypes: Record<string, string> = {
  "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp",
};

export async function GET(request: NextRequest) {
  const currentUser = await getAuthenticatedUser(request.headers);
  if (!currentUser) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  const [bankInfo] = await getUserBankInfo(currentUser.id);
  const key = bankInfo?.invoice_logo_object_key;
  if (!key) return NextResponse.json({ message: "No invoice logo is set." }, { status: 404 });
  if (!isR2Configured()) return NextResponse.json({ message: "Logo storage is unavailable." }, { status: 503 });
  try {
    const object = await getR2Client().send(new GetObjectCommand({ Bucket: getR2Bucket(), Key: key }));
    if (!object.Body) return NextResponse.json({ message: "Logo file not found." }, { status: 404 });
    return new NextResponse(object.Body.transformToWebStream(), { headers: { "Content-Type": object.ContentType || "application/octet-stream", "Cache-Control": "private, max-age=300", "X-Content-Type-Options": "nosniff" } });
  } catch {
    return NextResponse.json({ message: "Logo file could not be loaded." }, { status: 404 });
  }
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin !== request.nextUrl.origin) return NextResponse.json({ message: "Request origin is not allowed." }, { status: 403 });
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_SIZE + 64 * 1024) return NextResponse.json({ message: "Logo upload is too large." }, { status: 413 });
  const currentUser = await getAuthenticatedUser(request.headers);
  if (!currentUser) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  if (!isR2Configured()) return NextResponse.json({ message: "Logo storage is not configured." }, { status: 503 });
  try {
    const form = await request.formData();
    const file = form.get("file");
    const client = getR2Client();
    const bucket = getR2Bucket();
    if (!(file instanceof File)) return NextResponse.json({ message: "Choose an image file to upload." }, { status: 400 });
    const extension = imageTypes[file.type.toLowerCase()];
    if (!extension || file.size < 1 || file.size > MAX_SIZE) return NextResponse.json({ message: "Choose a PNG, JPEG, or WebP logo smaller than 3 MB." }, { status: 400 });
    const fileBytes = Buffer.from(await file.arrayBuffer());
    if (!isPaymentProofType(fileBytes.subarray(0, 16), file.type.toLowerCase())) return NextResponse.json({ message: "The uploaded file content does not match its image type." }, { status: 400 });
    const [previous] = await getUserBankInfo(currentUser.id);
    if (!previous) return NextResponse.json({ message: "Save your payment options before adding a logo." }, { status: 400 });
    const objectKey = `invoice-logos/${currentUser.id}/${randomUUID()}.${extension}`;
    await client.send(new PutObjectCommand({ Bucket: bucket, Key: objectKey, Body: fileBytes, ContentType: file.type.toLowerCase() }));
    await updateInvoiceLogo(currentUser.id, objectKey);
    if (previous.invoice_logo_object_key && previous.invoice_logo_object_key !== objectKey) {
      try { await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: previous.invoice_logo_object_key })); }
      catch (error) { console.error("Previous invoice logo cleanup failed", error instanceof Error ? error.message : "unknown error"); }
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Invoice logo update failed", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ message: "The logo could not be saved. Please try again." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin !== request.nextUrl.origin) return NextResponse.json({ message: "Request origin is not allowed." }, { status: 403 });
  const currentUser = await getAuthenticatedUser(request.headers);
  if (!currentUser) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  const [bankInfo] = await getUserBankInfo(currentUser.id);
  if (!bankInfo?.invoice_logo_object_key) return NextResponse.json({ ok: true });
  try {
    if (!isR2Configured()) throw new Error("Logo storage is not configured");
    await getR2Client().send(new DeleteObjectCommand({ Bucket: getR2Bucket(), Key: bankInfo.invoice_logo_object_key }));
    await updateInvoiceLogo(currentUser.id, null);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ message: "The logo could not be removed. Please try again." }, { status: 503 });
  }
}
