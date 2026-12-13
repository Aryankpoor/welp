import { deleteCustomer, getCustomers, updateCustomer } from "@/app/db/actions";
import { getAuthenticatedUser } from "@/lib/require-user";
import { checkRequestRateLimit } from "@/lib/request-rate-limit";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
  const id = Number(params.id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ message: "Invalid customer id" }, { status: 400 });

  try {
    const rate = await checkRequestRateLimit({ request: req, scope: "customer-edit", identity: user.id, limit: 30, windowSeconds: 60 * 60 });
    if (!rate.allowed) return NextResponse.json({ message: "Too many customer edits. Please try again later." }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
    const body = await req.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const address = typeof body.address === "string" ? body.address.trim() : "";
    if (!name || name.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !address || address.length > 2000) {
      return NextResponse.json({ message: "Enter a name, valid email address, and billing address." }, { status: 400 });
    }
    const customers = await getCustomers(user.id);
    const existing = customers.find((customer) => customer.id === id);
    if (!existing) return NextResponse.json({ message: "Customer not found." }, { status: 404 });
    if (existing.name !== name && customers.filter((customer) => customer.name === existing.name).length > 1) {
      return NextResponse.json({ message: "This customer shares a name with another record, so its linked invoices cannot be identified safely. Update the other customer first." }, { status: 409 });
    }
    if (customers.some((customer) => customer.id !== id && customer.name.toLowerCase() === name.toLowerCase())) {
      return NextResponse.json({ message: "A customer with that name already exists. Choose a distinct name so invoices remain linked correctly." }, { status: 409 });
    }
    const updated = await updateCustomer(id, user.id, existing.name, { name, email, address });
    if (!updated) return NextResponse.json({ message: "Customer not found." }, { status: 404 });
    return NextResponse.json({ message: "Customer details updated." });
  } catch (error) {
    console.error("Failed to update customer", error);
    return NextResponse.json({ message: "Customer details could not be updated." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
  const id = Number(params.id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ message: "Invalid customer id" }, { status: 400 });
  try {
    await deleteCustomer(id, user.id);
    return NextResponse.json({ message: "Customer deleted!" });
  } catch (error) {
    console.error("Failed to delete customer", error);
    return NextResponse.json({ message: "An error occurred" }, { status: 500 });
  }
}
