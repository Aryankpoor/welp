import { createInvoice, getCustomers, getUserInvoices } from "@/app/db/actions";
import { getAuthenticatedUser } from "@/lib/require-user";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
  try {
    const invoices = await getUserInvoices(user.id);
    return NextResponse.json({ message: "Invoices retrieved successfully!", invoices });
  } catch (error) {
    console.error("Failed to fetch invoices", error);
    return NextResponse.json({ message: "An error occurred" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
  const { customer, title, items, total } = await req.json();
  if (!customer || !title || !Array.isArray(items) || !Number.isFinite(Number(total))) return NextResponse.json({ message: "Missing or invalid invoice details" }, { status: 400 });
  try {
    const customers = await getCustomers(user.id);
    if (!customers.some((entry) => entry.name === customer)) return NextResponse.json({ message: "Customer not found" }, { status: 404 });
    await createInvoice({ user_id: user.id, customer_id: customer, title, total_amount: total, items: JSON.stringify(items) });
    return NextResponse.json({ message: "New Invoice Created!" }, { status: 201 });
  } catch (error) {
    console.error("Failed to create invoice", error);
    return NextResponse.json({ message: "An error occurred" }, { status: 500 });
  }
}
