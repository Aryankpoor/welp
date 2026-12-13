import { GetObjectCommand } from "@aws-sdk/client-s3";
import { NextRequest, NextResponse } from "next/server";
import { getInvoiceByPaymentToken, getUserBankInfo } from "@/app/db/actions";
import { getR2Bucket, getR2Client, isR2Configured } from "@/lib/r2";
import { checkRequestRateLimit } from "@/lib/request-rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, { params }: { params: { token: string } }) {
  try {
    const rate = await checkRequestRateLimit({ request, scope: "public-payment-logo", limit: 120, windowSeconds: 60 });
    if (!rate.allowed) return NextResponse.json({ message: "Too many requests." }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
  } catch (error) {
    console.error("Payment logo rate limit unavailable", error);
    return new NextResponse(null, { status: 503 });
  }
  if (!/^[0-9a-f-]{36}$/i.test(params.token) || !isR2Configured()) return new NextResponse(null, { status: 404 });
  const invoice = await getInvoiceByPaymentToken(params.token);
  if (!invoice) return new NextResponse(null, { status: 404 });
  const [bankInfo] = await getUserBankInfo(invoice.owner_id);
  if (!bankInfo?.invoice_logo_object_key) return new NextResponse(null, { status: 404 });
  try {
    const object = await getR2Client().send(new GetObjectCommand({ Bucket: getR2Bucket(), Key: bankInfo.invoice_logo_object_key }));
    if (!object.Body || !["image/png", "image/jpeg", "image/webp", "image/gif", "image/x-icon", "image/vnd.microsoft.icon"].includes(object.ContentType || "")) return new NextResponse(null, { status: 404 });
    return new NextResponse(object.Body.transformToWebStream(), { headers: { "Content-Type": object.ContentType!, "Cache-Control": "private, max-age=300", "X-Content-Type-Options": "nosniff" } });
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
