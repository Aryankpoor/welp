import { NextRequest, NextResponse } from "next/server";
import { setInvoicePaymentStatus } from "@/app/db/actions";
import { getAuthenticatedUser } from "@/lib/require-user";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
  const invoiceId = Number(params.id);
  if (!Number.isInteger(invoiceId) || invoiceId < 1) return NextResponse.json({ message: "Invalid invoice id." }, { status: 400 });
  try {
    const { status } = await req.json();
    if (status !== "paid" && status !== "delayed") return NextResponse.json({ message: "Choose paid or delayed." }, { status: 400 });
    const invoice = await setInvoicePaymentStatus(invoiceId, user.id, status);
    if (!invoice) return NextResponse.json({ message: "Invoice not found." }, { status: 404 });
    return NextResponse.json({ message: status === "paid" ? "Invoice marked as paid. Please keep verifying payments in your bank or UPI app." : "Invoice marked as delayed.", status: invoice.payment_status });
  } catch (error) {
    console.error("Unable to update invoice payment status", error);
    return NextResponse.json({ message: "Payment status could not be updated." }, { status: 500 });
  }
}
