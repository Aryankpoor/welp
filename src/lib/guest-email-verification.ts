import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const challengeCookie = "welp_guest_sender_challenge";
const verifiedCookie = "welp_guest_sender_verified";
const challengeTtlSeconds = 10 * 60;
const verifiedTtlSeconds = 30 * 60;

function secret() {
  const value = process.env.BETTER_AUTH_SECRET;
  if (!value) throw new Error("BETTER_AUTH_SECRET is not configured.");
  return value;
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

function pack(payload: object) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

function unpack<T>(token: string | undefined): T | null {
  if (!token) return null;
  const [body, signature, extra] = token.split(".");
  if (!body || !signature || extra) return null;
  const expected = Buffer.from(sign(body));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  try { return JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as T; }
  catch { return null; }
}

function cookieOptions(maxAge: number) {
  return { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/api/guest-invoices", maxAge };
}

export async function setGuestSenderChallenge(email: string, code: string) {
  const jar = await cookies();
  const now = Date.now();
  jar.set(challengeCookie, pack({ email, digest: sign(`${email}:${code}`), expiresAt: now + challengeTtlSeconds * 1000, attempts: 0 }), cookieOptions(challengeTtlSeconds));
  jar.set(verifiedCookie, "", cookieOptions(0));
}

export async function checkGuestSenderCode(email: string, code: string) {
  const jar = await cookies();
  const challenge = unpack<{ email: string; digest: string; expiresAt: number; attempts: number }>(jar.get(challengeCookie)?.value);
  if (!challenge || challenge.email !== email || challenge.expiresAt <= Date.now() || challenge.attempts >= 5) return { valid: false, locked: Boolean(challenge && challenge.attempts >= 5) };
  const expected = Buffer.from(challenge.digest);
  const actual = Buffer.from(sign(`${email}:${code}`));
  const valid = expected.length === actual.length && timingSafeEqual(expected, actual);
  if (valid) {
    jar.set(verifiedCookie, pack({ email, expiresAt: Date.now() + verifiedTtlSeconds * 1000 }), cookieOptions(verifiedTtlSeconds));
    jar.set(challengeCookie, "", cookieOptions(0));
    return { valid: true, locked: false };
  }
  const attempts = challenge.attempts + 1;
  jar.set(challengeCookie, pack({ ...challenge, attempts }), cookieOptions(Math.max(1, Math.ceil((challenge.expiresAt - Date.now()) / 1000))));
  return { valid: false, locked: attempts >= 5 };
}

export async function isGuestSenderVerified(email: string) {
  const jar = await cookies();
  const verification = unpack<{ email: string; expiresAt: number }>(jar.get(verifiedCookie)?.value);
  return Boolean(verification && verification.email === email && verification.expiresAt > Date.now());
}
