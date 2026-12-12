import { NextRequest, NextResponse } from "next/server";
import { getInvoiceByPaymentToken, getInvoiceProofs, markCustomerPaymentClaimed } from "@/app/db/actions";

export const dynamic = "force-dynamic";

export async function POST(_req: NextRequest, { params }: { params: { token: string } }) {
  try {
    const invoice = await getInvoiceByPaymentToken(params.token);
    if (!invoice) return NextResponse.json({ message: "Payment page not found." }, { status: 404 });
    if (invoice.payment_status === "paid") {
      return NextResponse.json({ message: "The invoice sender has already marked this invoice as paid." }, { status: 409 });
    }
    const proofs = await getInvoiceProofs(invoice.id);
    if (!proofs.some((proof) => proof.uploaded)) {
      return NextResponse.json({ message: "Attach at least one payment proof before marking this payment as completed." }, { status: 400 });
    }
    await markCustomerPaymentClaimed(params.token);
    return NextResponse.json({ message: "Your payment claim was sent to the invoice sender." });
  } catch (error) {
    console.error("Unable to record customer payment claim", error);
    return NextResponse.json({ message: "Your payment claim could not be sent." }, { status: 500 });
  }
}
