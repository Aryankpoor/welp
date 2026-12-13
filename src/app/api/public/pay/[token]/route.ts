import { NextRequest, NextResponse } from "next/server";
import { getInvoiceByPaymentToken, getInvoiceProofs, getUserBankInfo, getUserNationality } from "@/app/db/actions";
import { checkRequestRateLimit } from "@/lib/request-rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, { params }: { params: { token: string } }) {
  try {
    const rate = await checkRequestRateLimit({ request: req, scope: "public-payment-page", limit: 120, windowSeconds: 60 });
    if (!rate.allowed) return NextResponse.json({ message: "Too many requests. Please slow down." }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
    const token = params.token;
    if (!/^[0-9a-f-]{36}$/i.test(token)) return NextResponse.json({ message: "Payment page not found." }, { status: 404 });
    const invoice = await getInvoiceByPaymentToken(token);
    if (!invoice) return NextResponse.json({ message: "Payment page not found." }, { status: 404 });

    const [bankInfo, proofs, nationality] = await Promise.all([
      getUserBankInfo(invoice.owner_id),
      getInvoiceProofs(invoice.id),
      getUserNationality(invoice.owner_id),
    ]);
    const paymentInfo = bankInfo[0];
    const upiAvailable = nationality?.trim().toLowerCase() === "india" && Boolean(paymentInfo?.upi_id) && paymentInfo?.currency === "₹";

    return NextResponse.json({
      invoice: {
        title: invoice.title,
        amount: Number(invoice.total_amount),
        currency: invoice.currency || paymentInfo?.currency || "",
        createdAt: invoice.created_at,
        status: invoice.payment_status,
        expiresAt: invoice.payment_link_expires_at,
        accessedAt: invoice.payment_link_accessed_at,
        proofCount: proofs.filter((proof) => proof.uploaded).length,
        dueDate: invoice.due_date,
      },
      upiAvailable,
      payee: upiAvailable ? { name: paymentInfo.account_name, upiId: paymentInfo.upi_id, currency: paymentInfo.currency } : null,
    });
  } catch (error) {
    console.error("Unable to load public payment page", error);
    return NextResponse.json({ message: "Payment details could not be loaded." }, { status: 500 });
  }
}
