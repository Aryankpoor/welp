import { toNextJsHandler } from "better-auth/next-js";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const handlers = toNextJsHandler(auth);

async function allowEnrollment(request: Request) {
  const pathname = new URL(request.url).pathname;
  if (!pathname.startsWith("/api/auth/passkey/")) return true;

  if (process.env.WELP_ADMIN_USER_ID && !process.env.WELP_ADMIN_ENROLLMENT_USER_ID && [
    "/api/auth/passkey/generate-authenticate-options",
    "/api/auth/passkey/verify-authentication",
  ].includes(pathname)) return true;

  const target = process.env.WELP_ADMIN_ENROLLMENT_USER_ID;
  if (!target || process.env.WELP_ADMIN_USER_ID || ![
    "/api/auth/passkey/generate-register-options",
    "/api/auth/passkey/verify-registration",
  ].includes(pathname)) return false;

  const session = await auth.api.getSession({
    headers: request.headers,
    query: { disableCookieCache: true },
  });
  return session?.user.id === target && session.user.emailVerified;
}

export async function GET(request: Request) {
  if (!(await allowEnrollment(request))) return new NextResponse(null, { status: 404 });
  return handlers.GET(request);
}

export async function POST(request: Request) {
  if (!(await allowEnrollment(request))) return new NextResponse(null, { status: 404 });
  return handlers.POST(request);
}
