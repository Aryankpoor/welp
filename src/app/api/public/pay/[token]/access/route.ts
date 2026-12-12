import { NextRequest, NextResponse } from "next/server";
import { getInvoiceByPaymentToken, markPaymentLinkAccessed } from "@/app/db/actions";

export const dynamic = "force-dynamic";

export async function POST(_req: NextRequest, { params }: { params: { token: string } }) {
  try {
    const invoice = await getInvoiceByPaymentToken(params.token);
    if (!invoice) return NextResponse.json({ message: "Payment page not found." }, { status: 404 });
    await markPaymentLinkAccessed(params.token);
    return NextResponse.json({ accessedAt: invoice.payment_link_accessed_at ?? new Date() });
  } catch (error) {
    console.error("Unable to record payment page access", error);
    return NextResponse.json({ message: "Could not record page access." }, { status: 500 });
  }
}
