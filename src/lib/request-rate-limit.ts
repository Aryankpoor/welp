import { createHmac } from "node:crypto";
import { lt, sql } from "drizzle-orm";
import { db } from "@/app/db";
import { signupEmailCheckLimits } from "@/app/db/schema";

/**
 * Persistent fixed-window limiter shared by public and authenticated routes.
 * Only an HMAC of the caller identifier and time bucket is stored, never the
 * raw IP address or user ID. Uses the existing rate-limit table.
 */
export async function checkRequestRateLimit({
  request,
  scope,
  limit,
  windowSeconds,
  identity,
  combineIdentityWithIp = false,
}: {
  request: Request;
  scope: string;
  limit: number;
  windowSeconds: number;
  identity?: string;
  combineIdentityWithIp?: boolean;
}): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("BETTER_AUTH_SECRET is not configured.");

  const headers = request.headers;
  const ip = headers.get("x-nf-client-connection-ip")
    || headers.get("x-real-ip")
    || headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || "unknown";
  const actor = identity
    ? `${combineIdentityWithIp ? "resource" : "identity"}:${identity}${combineIdentityWithIp ? `:ip:${ip}` : ""}`
    : `ip:${ip}`;
  const now = Date.now();
  const bucketNumber = Math.floor(now / (windowSeconds * 1000));
  const bucketKey = createHmac("sha256", secret)
    .update(`${scope}:${actor}:${bucketNumber}`)
    .digest("hex");

  const [bucket] = await db
    .insert(signupEmailCheckLimits)
    .values({ bucket_key: bucketKey, hits: 1 })
    .onConflictDoUpdate({
      target: signupEmailCheckLimits.bucket_key,
      set: { hits: sql`${signupEmailCheckLimits.hits} + 1` },
    })
    .returning({ hits: signupEmailCheckLimits.hits });

  if (Math.random() < 0.01) {
    await db.delete(signupEmailCheckLimits).where(
      lt(signupEmailCheckLimits.created_at, new Date(now - 24 * 60 * 60 * 1000)),
    );
  }

  return {
    allowed: bucket.hits <= limit,
    retryAfterSeconds: Math.max(1, Math.ceil(((bucketNumber + 1) * windowSeconds * 1000 - now) / 1000)),
  };
}
