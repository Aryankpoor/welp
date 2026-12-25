import { invoiceSender } from "@/lib/mail-addresses";
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import GuestInvoiceEmail, { type GuestInvoiceItem } from "@/app/emails/guest-invoice-email";
import { checkRequestRateLimit } from "@/lib/request-rate-limit";
import { isGuestSenderVerified } from "@/lib/guest-email-verification";

const configuredSender = invoiceSender();

export const runtime = "nodejs";
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const currencies: Record<string, string> = { USD: "$", INR: "₹", GBP: "£", EUR: "€", CAD: "CA$", AUD: "A$", JPY: "¥", CNY: "CN¥" };

type Body = {
  invoiceNumber?: unknown; senderName?: unknown; senderEmail?: unknown;
  recipientName?: unknown; recipientEmail?: unknown; recipientAddress?: unknown;
  title?: unknown; currency?: unknown; dueDate?: unknown; items?: unknown; website?: unknown;
  consent?: unknown;
};

function text(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") && request.headers.get("origin") !== request.nextUrl.origin) return NextResponse.json({ message: "This request could not be accepted." }, { status: 403 });
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 32_000) return NextResponse.json({ message: "The invoice is too large to send." }, { status: 413 });
  try {
    const ipLimit = await checkRequestRateLimit({ request, scope: "guest-invoice-send-ip", limit: 4, windowSeconds: 60 * 60 });
    if (!ipLimit.allowed) return NextResponse.json({ message: "You have reached the guest invoice sending limit. Please try again later." }, { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSeconds) } });
    const body = await request.json().catch(() => null) as Body | null;
    if (!body) return NextResponse.json({ message: "Enter the invoice details and try again." }, { status: 400 });
    if (typeof body.website === "string" && body.website.trim()) return NextResponse.json({ ok: true });

    const senderName = text(body.senderName, 120);
    const senderEmail = text(body.senderEmail, 254).toLowerCase();
    const recipientName = text(body.recipientName, 120);
    const recipientEmail = text(body.recipientEmail, 254).toLowerCase();
    const recipientAddress = text(body.recipientAddress, 500);
    const title = text(body.title, 200);
    const currency = typeof body.currency === "string" ? body.currency : "";
    const invoiceNumber = typeof body.invoiceNumber === "string" && /^G-[A-F0-9]{8}$/.test(body.invoiceNumber) ? body.invoiceNumber : "";
    const dueDate = typeof body.dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.dueDate) && Number.isFinite(new Date(`${body.dueDate}T00:00:00Z`).getTime()) && new Date(`${body.dueDate}T00:00:00Z`).toISOString().slice(0, 10) === body.dueDate ? body.dueDate : undefined;
    if (!senderName || !emailPattern.test(senderEmail) || !recipientName || !emailPattern.test(recipientEmail) || senderEmail === recipientEmail || !title || !invoiceNumber || !currencies[currency] || body.consent !== true || (body.dueDate && !dueDate) || !Array.isArray(body.items) || body.items.length < 1 || body.items.length > 20) {
      return NextResponse.json({ message: "Check the sender, customer, invoice and line item details." }, { status: 400 });
    }
    if (!await isGuestSenderVerified(senderEmail)) return NextResponse.json({ message: "Verify your source email before sending this invoice." }, { status: 403 });

    const items: GuestInvoiceItem[] = [];
    for (const raw of body.items) {
      if (!raw || typeof raw !== "object") return NextResponse.json({ message: "One of the invoice items is invalid." }, { status: 400 });
      const item = raw as { name?: unknown; unitPrice?: unknown; quantity?: unknown };
      const name = text(item.name, 160);
      const unitPrice = Number(item.unitPrice);
      const quantity = Number(item.quantity);
      if (!name || !Number.isFinite(unitPrice) || unitPrice <= 0 || unitPrice > 100_000_000 || !Number.isInteger(quantity) || quantity < 1 || quantity > 10_000) return NextResponse.json({ message: "Use a valid item name, positive unit price, and whole-number quantity." }, { status: 400 });
      items.push({ name, unitPrice: Math.round(unitPrice * 100) / 100, quantity });
    }
    const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    if (!Number.isFinite(total) || total <= 0 || total > 1_000_000_000) return NextResponse.json({ message: "The invoice total is outside the supported range." }, { status: 400 });

    if (!process.env.RESEND_API_KEY || !configuredSender) return NextResponse.json({ message: "Guest invoice email delivery is temporarily unavailable." }, { status: 503 });

    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: configuredSender,
      to: [recipientEmail],
      replyTo: senderEmail,
      subject: `Invoice ${invoiceNumber} from ${senderName.replace(/[\r\n\t]+/g, " ")}: ${title.replace(/[\r\n\t]+/g, " ")}`,
      react: GuestInvoiceEmail({ invoiceNumber, senderName, senderEmail, recipientName, recipientAddress, title, currency: currencies[currency], items, total, dueDate }),
    });
    if (error) {
      console.error("Guest invoice email failed", error.name);
      return NextResponse.json({ message: "The invoice email could not be delivered. Please try again later." }, { status: 502 });
    }
    return NextResponse.json({ message: "Invoice email sent. Welp did not save an invoice copy." });
  } catch (error) {
    console.error("Guest invoice send unavailable", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ message: "Guest invoice sending is temporarily unavailable." }, { status: 503 });
  }
}
