import { accountSender } from "@/lib/mail-addresses";
import { randomInt } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { checkRequestRateLimit } from "@/lib/request-rate-limit";
import { setGuestSenderChallenge } from "@/lib/guest-email-verification";

const configuredSender = accountSender();

export const runtime = "nodejs";
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") && request.headers.get("origin") !== request.nextUrl.origin) return NextResponse.json({ message: "This request could not be accepted." }, { status: 403 });
  try {
    const rate = await checkRequestRateLimit({ request, scope: "guest-invoice-email-verify", limit: 5, windowSeconds: 60 * 60 });
    if (!rate.allowed) return NextResponse.json({ message: "Too many verification requests. Please try again later." }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
    const body = await request.json().catch(() => null) as { email?: unknown } | null;
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!email || email.length > 254 || !emailPattern.test(email)) return NextResponse.json({ message: "Enter a valid source email address." }, { status: 400 });
    if (!process.env.RESEND_API_KEY || !configuredSender) return NextResponse.json({ message: "Email delivery is temporarily unavailable." }, { status: 503 });
    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: configuredSender,
      to: [email],
      subject: "Verify your email to send a guest invoice",
      text: `Your Welp guest invoice verification code is ${code}. It expires in 10 minutes. If you did not request it, you can ignore this email.`,
    });
    if (error) {
      console.error("Guest invoice email verification failed", error.name);
      return NextResponse.json({ message: "We could not send the verification code. Please try again." }, { status: 502 });
    }
    await setGuestSenderChallenge(email, code);
    return NextResponse.json({ message: "Check your email for a verification code. It expires in 10 minutes." });
  } catch (error) {
    console.error("Guest invoice verification unavailable", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ message: "Email verification is temporarily unavailable." }, { status: 503 });
  }
}
