import { NextRequest, NextResponse } from "next/server";
import { checkRequestRateLimit } from "@/lib/request-rate-limit";
import { checkGuestSenderCode } from "@/lib/guest-email-verification";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") && request.headers.get("origin") !== request.nextUrl.origin) return NextResponse.json({ message: "This request could not be accepted." }, { status: 403 });
  try {
    const rate = await checkRequestRateLimit({ request, scope: "guest-invoice-email-confirm", limit: 12, windowSeconds: 15 * 60 });
    if (!rate.allowed) return NextResponse.json({ message: "Too many attempts. Request a new code later." }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
    const body = await request.json().catch(() => null) as { email?: unknown; code?: unknown } | null;
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const code = typeof body?.code === "string" ? body.code.trim() : "";
    if (!email || !/^\S+@\S+\.\S+$/.test(email) || !/^\d{6}$/.test(code)) return NextResponse.json({ message: "Enter the six-digit code sent to your source email." }, { status: 400 });
    const result = await checkGuestSenderCode(email, code);
    if (!result.valid) return NextResponse.json({ message: result.locked ? "Too many incorrect codes. Request a new code." : "That code is invalid or expired." }, { status: result.locked ? 429 : 400 });
    return NextResponse.json({ message: "Source email verified. You can send your invoice." });
  } catch (error) {
    console.error("Guest invoice email confirmation unavailable", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ message: "Email verification is temporarily unavailable." }, { status: 503 });
  }
}
