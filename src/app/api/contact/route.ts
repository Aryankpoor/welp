import { accountSender, supportAddress } from "@/lib/mail-addresses";
import { Resend } from "resend";
import { NextRequest, NextResponse } from "next/server";
import { checkRequestRateLimit } from "@/lib/request-rate-limit";

const configuredSender = accountSender();

export const runtime = "nodejs";
const contactAddress = supportAddress();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json({ message: "This request could not be accepted." }, { status: 403 });
  }

  try {
    const rate = await checkRequestRateLimit({ request, scope: "contact-form", limit: 5, windowSeconds: 60 * 60 });
    if (!rate.allowed) {
      return NextResponse.json(
        { message: "Too many messages were sent. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
      );
    }
  } catch (error) {
    console.error("Contact form rate limit unavailable", error);
    return NextResponse.json({ message: "Contact form is temporarily unavailable. Please email us directly." }, { status: 503 });
  }

  let body: { name?: unknown; email?: unknown; message?: unknown; website?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Please complete the form and try again." }, { status: 400 });
  }

  // Quietly accept honeypot submissions to avoid advertising the spam check.
  if (typeof body.website === "string" && body.website.trim()) return NextResponse.json({ ok: true });
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!name || name.length > 120 || !emailPattern.test(email) || email.length > 254 || !message || message.length > 5000) {
    return NextResponse.json({ message: "Enter a name, valid email address, and a message under 5,000 characters." }, { status: 400 });
  }
  if (!process.env.RESEND_API_KEY || !configuredSender) {
    return NextResponse.json({ message: `Contact email is temporarily unavailable. Please email us directly at ${contactAddress}.` }, { status: 503 });
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: configuredSender,
      to: [contactAddress],
      replyTo: email,
      subject: `Welp contact message from ${name.replace(/[\r\n]+/g, " ").slice(0, 120)}`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
    });
    if (error) {
      console.error("Resend contact message failed", error.name);
      return NextResponse.json({ message: "Your message could not be sent. Please try again or email us directly." }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Contact form delivery failed", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ message: "Your message could not be sent. Please try again or email us directly." }, { status: 502 });
  }
}
