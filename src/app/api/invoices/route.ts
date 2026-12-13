import { createInvoice, getCustomers, getUserBankInfo, getUserInvoices } from "@/app/db/actions";
import { getAuthenticatedUser } from "@/lib/require-user";
import { NextRequest, NextResponse } from "next/server";
import { checkRequestRateLimit } from "@/lib/request-rate-limit";

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
  try {
    const [invoices, bankInfo] = await Promise.all([getUserInvoices(user.id), getUserBankInfo(user.id)]);
    const upiEnabled = user.nationality?.trim().toLowerCase() === "india" && Boolean(bankInfo[0]?.upi_id) && bankInfo[0]?.currency === "₹";
    return NextResponse.json({ message: "Invoices retrieved successfully!", invoices, upiEnabled });
  } catch (error) {
    console.error("Failed to fetch invoices", error);
    return NextResponse.json({ message: "An error occurred" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
  try {
    const rate = await checkRequestRateLimit({ request: req, scope: "invoice-create", identity: user.id, limit: 30, windowSeconds: 60 * 60 });
    if (!rate.allowed) return NextResponse.json({ message: "You have created many invoices recently. Please try again later." }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
  } catch (error) {
    console.error("Invoice creation rate limit unavailable", error);
    return NextResponse.json({ message: "Invoice creation is temporarily unavailable." }, { status: 503 });
  }
  const { customer, title, items, total, enableUpi, paymentExpiryDays, dueDate } = await req.json();
  if (!customer || typeof title !== "string" || !title.trim() || title.length > 200 || !Array.isArray(items) || !items.length || items.length > 100 || !Number.isFinite(Number(total)) || Number(total) <= 0) return NextResponse.json({ message: "Missing or invalid invoice details" }, { status: 400 });
  if (dueDate !== undefined && dueDate !== null && (typeof dueDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate) || !Number.isFinite(new Date(`${dueDate}T00:00:00Z`).getTime()) || new Date(`${dueDate}T00:00:00Z`).toISOString().slice(0, 10) !== dueDate)) return NextResponse.json({ message: "Choose a valid invoice due date." }, { status: 400 });
  try {
    const customers = await getCustomers(user.id);
    if (!customers.some((entry) => entry.name === customer)) return NextResponse.json({ message: "Customer not found" }, { status: 404 });
    const [paymentInfo] = await getUserBankInfo(user.id);
    const canUseUpi = user.nationality?.trim().toLowerCase() === "india" && Boolean(paymentInfo?.upi_id) && paymentInfo?.currency === "₹";
    const selectedExpiry = paymentExpiryDays === "never" ? null : Number(paymentExpiryDays);
    if (enableUpi && (!canUseUpi || (selectedExpiry !== null && ![3, 7, 14, 30, 90].includes(selectedExpiry)))) {
      return NextResponse.json({ message: "Set India as your nationality, add a UPI ID, and use INR before enabling UPI payments." }, { status: 400 });
    }
    const expiresAt = enableUpi && selectedExpiry !== null ? new Date(Date.now() + selectedExpiry * 24 * 60 * 60 * 1000) : null;
    const invoice = await createInvoice({
      user_id: user.id,
      customer_id: customer,
      title: title.trim(),
      total_amount: String(total),
      currency: paymentInfo?.currency || "$",
      show_upi_id: user.nationality?.trim().toLowerCase() === "india" && paymentInfo?.show_upi_id_on_invoice !== false,
      items: JSON.stringify(items),
      enable_upi: Boolean(enableUpi),
      payment_link_expires_at: expiresAt,
      due_date: dueDate || null,
    });
    return NextResponse.json({ message: "New Invoice Created!", invoiceId: invoice.id }, { status: 201 });
  } catch (error) {
    console.error("Failed to create invoice", error);
    return NextResponse.json({ message: "An error occurred" }, { status: 500 });
  }
}
