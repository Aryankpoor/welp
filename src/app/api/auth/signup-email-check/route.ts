import { NextRequest, NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/app/db";
import { user } from "@/app/db/schema";
import { checkRequestRateLimit } from "@/lib/request-rate-limit";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_CHECKS_PER_IP_PER_MINUTE = 10;

export async function POST(req: NextRequest) {
  try {
    const rate = await checkRequestRateLimit({ request: req, scope: "signup-email-check", limit: MAX_CHECKS_PER_IP_PER_MINUTE, windowSeconds: 60 });
    if (!rate.allowed) {
      return NextResponse.json(
        { message: "Too many signup attempts. Please wait a minute and try again." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
      );
    }

    const body = await req.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!EMAIL_PATTERN.test(email) || email.length > 320) {
      return NextResponse.json({ message: "Enter a valid email address." }, { status: 400 });
    }

    const [existing] = await db
      .select({ id: user.id })
      .from(user)
      .where(sql`lower(${user.email}) = ${email}`)
      .limit(1);

    return NextResponse.json({ exists: Boolean(existing) });
  } catch (error) {
    console.error("Signup email check failed", error);
    return NextResponse.json({ message: "Could not check this email right now." }, { status: 500 });
  }
}
