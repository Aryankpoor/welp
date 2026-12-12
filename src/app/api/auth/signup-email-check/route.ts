import { createHmac } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { sql, lt } from "drizzle-orm";
import { db } from "@/app/db";
import { signupEmailCheckLimits, user } from "@/app/db/schema";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_CHECKS_PER_IP_PER_MINUTE = 10;

function hash(value: string, secret: string) {
  return createHmac("sha256", secret).update(value).digest("hex");
}

export async function POST(req: NextRequest) {
  try {
    const secret = process.env.BETTER_AUTH_SECRET;
    if (!secret) throw new Error("BETTER_AUTH_SECRET is not configured.");

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const minuteBucket = Math.floor(Date.now() / 60_000);
    const bucketKey = hash(`${ip}:${minuteBucket}`, secret);

    const [bucket] = await db
      .insert(signupEmailCheckLimits)
      .values({ bucket_key: bucketKey, hits: 1 })
      .onConflictDoUpdate({
        target: signupEmailCheckLimits.bucket_key,
        set: { hits: sql`${signupEmailCheckLimits.hits} + 1` },
      })
      .returning({ hits: signupEmailCheckLimits.hits });

    if (bucket.hits > MAX_CHECKS_PER_IP_PER_MINUTE) {
      return NextResponse.json(
        { message: "Too many signup attempts. Please wait a minute and try again." },
        { status: 429 },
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

    if (Math.random() < 0.02) {
      await db.delete(signupEmailCheckLimits).where(
        lt(signupEmailCheckLimits.created_at, new Date(Date.now() - 24 * 60 * 60 * 1000)),
      );
    }

    return NextResponse.json({ exists: Boolean(existing) });
  } catch (error) {
    console.error("Signup email check failed", error);
    return NextResponse.json({ message: "Could not check this email right now." }, { status: 500 });
  }
}
