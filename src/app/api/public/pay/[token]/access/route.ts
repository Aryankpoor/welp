import { NextRequest, NextResponse } from "next/server";
import { getInvoiceByPaymentToken, getUserBankInfo, getUserNationality, markPaymentLinkAccessed } from "@/app/db/actions";
import { checkRequestRateLimit } from "@/lib/request-rate-limit";

export const dynamic = "force-dynamic";

export async function POST(_req: NextRequest, { params }: { params: { token: string } }) {
  try {
    const rate = await checkRequestRateLimit({ request: _req, scope: "public-payment-access", identity: params.token, limit: 30, windowSeconds: 60 });
    if (!rate.allowed) return NextResponse.json({ message: "Please wait before trying again." }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
    const invoice = await getInvoiceByPaymentToken(params.token);
    if (!invoice) return NextResponse.json({ message: "Payment page not found." }, { status: 404 });
    const [nationality, bankInfo] = await Promise.all([getUserNationality(invoice.owner_id), getUserBankInfo(invoice.owner_id)]);
    if (nationality?.trim().toLowerCase() !== "india" || !bankInfo[0]?.upi_id || bankInfo[0].currency !== "₹") {
      return NextResponse.json({ accessedAt: null, tracked: false });
    }
    await markPaymentLinkAccessed(params.token);
    return NextResponse.json({ accessedAt: invoice.payment_link_accessed_at ?? new Date(), tracked: true });
  } catch (error) {
    console.error("Unable to record payment page access", error);
    return NextResponse.json({ message: "Could not record page access." }, { status: 500 });
  }
}
