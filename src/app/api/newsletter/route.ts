import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { checkRequestRateLimit } from "@/lib/request-rate-limit";
import { isNewsletterSubscribed, newsletterConfigured, setNewsletterSubscription } from "@/lib/newsletter";

export const dynamic = "force-dynamic";

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

async function verifiedUser(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers, query: { disableCookieCache: true } });
  return session?.user.emailVerified ? session.user : null;
}

export async function GET(request: NextRequest) {
  if (!newsletterConfigured()) return json({ available: false });
  const user = await verifiedUser(request);
  if (!user) return json({ error: "Sign in with a verified email to manage your newsletter." }, 401);
  try {
    return json({ available: true, subscribed: await isNewsletterSubscribed(user.email) });
  } catch {
    return json({ error: "Email preferences are temporarily unavailable." }, 503);
  }
}

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin) return json({ error: "Request could not be accepted." }, 403);
  if (!newsletterConfigured()) return json({ error: "Newsletter subscriptions are unavailable." }, 503);
  const user = await verifiedUser(request);
  if (!user) return json({ error: "Sign in with a verified email to manage your newsletter." }, 401);

  try {
    const rate = await checkRequestRateLimit({ request, scope: "newsletter-preference", identity: user.id, combineIdentityWithIp: false, limit: 10, windowSeconds: 600 });
    if (!rate.allowed) return json({ error: "Too many changes. Please try again later." }, 429);
    const body = await request.json().catch(() => null);
    if (typeof body?.subscribed !== "boolean") return json({ error: "Select a newsletter preference." }, 400);
    await setNewsletterSubscription(user.email, body.subscribed);
    return json({ subscribed: body.subscribed });
  } catch {
    return json({ error: "Your change could not be confirmed. Please try again." }, 503);
  }
}
