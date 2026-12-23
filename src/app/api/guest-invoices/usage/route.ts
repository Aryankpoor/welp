import { NextRequest, NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/app/db";
import { guestInvoiceUsage } from "@/app/db/schema";
import { checkRequestRateLimit } from "@/lib/request-rate-limit";

export const runtime = "nodejs";

function utcDate() {
  return new Date().toISOString().slice(0, 10);
}

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") && request.headers.get("origin") !== request.nextUrl.origin) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  try {
    // Abuse limiter uses a short-lived HMAC bucket; this endpoint accepts and stores no invoice fields.
    const rate = await checkRequestRateLimit({
      request,
      scope: "guest-invoice-usage",
      limit: 30,
      windowSeconds: 24 * 60 * 60,
    });
    if (!rate.allowed) {
      return NextResponse.json({ ok: false }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
    }

    const day = utcDate();
    await db.insert(guestInvoiceUsage)
      .values({ usage_date: day, generated_count: 1 })
      .onConflictDoUpdate({
        target: guestInvoiceUsage.usage_date,
        set: { generated_count: sql`${guestInvoiceUsage.generated_count} + 1` },
      });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Guest invoice aggregate tracking unavailable", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
