import { NextRequest, NextResponse } from "next/server";
import { markInvoiceDownloaded } from "@/app/db/actions";
import { getAuthenticatedUser } from "@/lib/require-user";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
  const invoiceId = Number(params.id);
  if (!Number.isInteger(invoiceId) || invoiceId < 1) return NextResponse.json({ message: "Invalid invoice id." }, { status: 400 });
  const invoice = await markInvoiceDownloaded(invoiceId, user.id);
  if (!invoice) return NextResponse.json({ message: "Invoice not found." }, { status: 404 });
  return NextResponse.json({ downloadedAt: invoice.downloaded_at });
}
