import { NextRequest, NextResponse } from "next/server";
import { getSingleInvoice, setInvoicePaymentStatus } from "@/app/db/actions";
import { getAuthenticatedUser } from "@/lib/require-user";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
  const invoiceId = Number(params.id);
  if (!Number.isInteger(invoiceId) || invoiceId < 1) return NextResponse.json({ message: "Invalid invoice id." }, { status: 400 });
  try {
    const { status, amountReceived } = await req.json();
    if (status !== "paid" && status !== "partial" && status !== "unpaid") return NextResponse.json({ message: "Choose full, partial, or unpaid." }, { status: 400 });
    const [existing] = await getSingleInvoice(invoiceId, user.id);
    if (!existing) return NextResponse.json({ message: "Invoice not found." }, { status: 404 });
    let received = 0;
    if (status === "paid") received = Number(existing.total_amount);
    else if (status === "partial") {
      received = typeof amountReceived === "number" || typeof amountReceived === "string" ? Number(amountReceived) : NaN;
      if (!Number.isFinite(received) || received <= 0 || received >= Number(existing.total_amount)) {
        return NextResponse.json({ message: "A partial payment must be greater than 0 and less than the invoice total." }, { status: 400 });
      }
    }
    const invoice = await setInvoicePaymentStatus(invoiceId, user.id, status, String(received));
    if (!invoice) return NextResponse.json({ message: "Invoice not found." }, { status: 404 });
    return NextResponse.json({ message: status === "paid" ? "Invoice marked as paid in full. Please keep verifying the payment independently." : status === "partial" ? "Partial payment recorded. Please keep verifying the payment independently." : "Invoice marked as unpaid.", status: invoice.payment_status, amount_received: invoice.amount_received });
  } catch (error) {
    console.error("Unable to update invoice payment status", error);
    return NextResponse.json({ message: "Payment status could not be updated." }, { status: 500 });
  }
}
