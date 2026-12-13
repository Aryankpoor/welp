import { addCustomer, getCustomers } from "@/app/db/actions";
import { getAuthenticatedUser } from "@/lib/require-user";
import { NextRequest, NextResponse } from "next/server";
import { checkRequestRateLimit } from "@/lib/request-rate-limit";

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
  try {
    const rate = await checkRequestRateLimit({ request: req, scope: "customer-create", identity: user.id, limit: 30, windowSeconds: 60 * 60 });
    if (!rate.allowed) return NextResponse.json({ message: "You have added many customers recently. Please try again later." }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
  } catch (error) {
    console.error("Customer creation rate limit unavailable", error);
    return NextResponse.json({ message: "Customer creation is temporarily unavailable." }, { status: 503 });
  }
  const { customerName, customerEmail, customerAddress } = await req.json();
  if (!customerName || !customerEmail || !customerAddress) return NextResponse.json({ message: "Missing customer details" }, { status: 400 });
  try {
    await addCustomer({ user_id: user.id, name: customerName, email: customerEmail, address: customerAddress });
    return NextResponse.json({ message: "New Customer Created!" }, { status: 201 });
  } catch (error) {
    console.error("Failed to create customer", error);
    return NextResponse.json({ message: "An error occurred" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
  try {
    const customers = await getCustomers(user.id);
    return NextResponse.json({ message: "Customers retrieved successfully!", customers });
  } catch (error) {
    console.error("Failed to fetch customers", error);
    return NextResponse.json({ message: "An error occurred" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
  return NextResponse.json({ message: "Use DELETE /api/customers/:id" }, { status: 405 });
}
