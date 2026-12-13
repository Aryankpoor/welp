import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { deleteInvoice, getInvoiceProofs, getSingleInvoice, updateInvoice, getCustomers } from "@/app/db/actions";
import { getR2Bucket, getR2Client, isR2Configured } from "@/lib/r2";
import { getAuthenticatedUser } from "@/lib/require-user";
import { checkRequestRateLimit } from "@/lib/request-rate-limit";
import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";

function isValidDueDate(value: unknown): value is string | null {
  if (value === null || value === "") return true;
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && Number.isFinite(new Date(`${value}T00:00:00Z`).getTime())
    && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  const id = Number(params.id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ message: "Invalid invoice id." }, { status: 400 });

  try {
    const rate = await checkRequestRateLimit({ request: req, scope: "invoice-edit", identity: user.id, limit: 30, windowSeconds: 60 * 60 });
    if (!rate.allowed) return NextResponse.json({ message: "Too many invoice edits. Please try again later." }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
    const [current] = await getSingleInvoice(id, user.id);
    if (!current) return NextResponse.json({ message: "Invoice not found." }, { status: 404 });
    if (current.payment_status !== "unpaid") return NextResponse.json({ message: "Only unpaid invoices can be edited. Reset the payment status first if it was recorded incorrectly." }, { status: 409 });
    const proofs = await getInvoiceProofs(id);
    if (proofs.some((proof) => proof.uploaded)) return NextResponse.json({ message: "This invoice has customer-submitted payment proof and can no longer be edited." }, { status: 409 });

    const body = await req.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const customerName = typeof body.customerName === "string" ? body.customerName.trim() : "";
    if (!title || title.length > 200 || !customerName || !Array.isArray(body.items) || body.items.length < 1 || body.items.length > 100 || !isValidDueDate(body.dueDate)) {
      return NextResponse.json({ message: "Enter an invoice title, customer, valid due date, and at least one line item." }, { status: 400 });
    }
    const customers = await getCustomers(user.id);
    if (!customers.some((customer) => customer.name === customerName)) return NextResponse.json({ message: "Choose one of your saved customers." }, { status: 400 });
    const items: { id: string; name: string; cost: number; quantity: number; price: number }[] = [];
    for (const item of body.items as unknown[]) {
      const candidate = item as { id?: unknown; name?: unknown; cost?: unknown; quantity?: unknown };
      const name = typeof candidate?.name === "string" ? candidate.name.trim() : "";
      const cost = Number(candidate?.cost);
      const quantity = Number(candidate?.quantity);
      if (!name || name.length > 200 || !Number.isFinite(cost) || cost <= 0 || !Number.isInteger(quantity) || quantity < 1 || quantity > 1_000_000) {
        return NextResponse.json({ message: "Check each line item name, positive cost, and whole-number quantity." }, { status: 400 });
      }
      items.push({ id: typeof candidate.id === "string" ? candidate.id : randomUUID(), name, cost, quantity, price: Math.round(cost * quantity * 100) / 100 });
    }
    const total = Math.round(items.reduce((sum, item) => sum + item.price, 0) * 100) / 100;
    if (!Number.isFinite(total) || total <= 0) return NextResponse.json({ message: "Invoice total must be greater than zero." }, { status: 400 });

    const updated = await updateInvoice(id, user.id, {
      customer_id: customerName,
      title,
      items: JSON.stringify(items),
      total_amount: total.toFixed(2),
      due_date: body.dueDate || null,
    });
    return NextResponse.json({ message: "Invoice updated.", invoice: updated });
  } catch (error) {
    console.error("Failed to update invoice", error);
    return NextResponse.json({ message: "Invoice could not be updated." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  const id = Number(params.id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ message: "Invalid invoice id." }, { status: 400 });

  try {
    const rate = await checkRequestRateLimit({ request: req, scope: "invoice-delete", identity: user.id, limit: 10, windowSeconds: 60 * 60 });
    if (!rate.allowed) return NextResponse.json({ message: "Too many deletion attempts. Please try again later." }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
    const [invoice] = await getSingleInvoice(id, user.id);
    if (!invoice) return NextResponse.json({ message: "Invoice not found." }, { status: 404 });
    const proofs = await getInvoiceProofs(id);
    if (proofs.length && !isR2Configured()) return NextResponse.json({ message: "Proof storage is unavailable, so this invoice cannot be safely deleted right now." }, { status: 503 });
    if (proofs.length) {
      const client = getR2Client();
      await Promise.all(proofs.map((proof) => client.send(new DeleteObjectCommand({ Bucket: getR2Bucket(), Key: proof.object_key }))));
    }
    const deleted = await deleteInvoice(id, user.id);
    if (!deleted) return NextResponse.json({ message: "Invoice not found." }, { status: 404 });
    return NextResponse.json({ message: "Invoice and its associated payment proof records were deleted." });
  } catch (error) {
    console.error("Failed to delete invoice", error);
    return NextResponse.json({ message: "Invoice could not be deleted. Please try again." }, { status: 500 });
  }
}
