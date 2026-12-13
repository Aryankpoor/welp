import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/app/db";
import { user } from "@/app/db/schema";
import { getAuthenticatedUser } from "@/lib/require-user";

export async function GET(request: NextRequest) {
  const currentUser = await getAuthenticatedUser(request.headers);
  if (!currentUser) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  const [profile] = await db.select({ hasCompletedGuide: user.hasCompletedGuide }).from(user).where(eq(user.id, currentUser.id)).limit(1);
  return NextResponse.json({ hasCompletedGuide: profile?.hasCompletedGuide ?? true });
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) return NextResponse.json({ message: "Request origin is not allowed." }, { status: 403 });
  const currentUser = await getAuthenticatedUser(request.headers);
  if (!currentUser) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  await db.update(user).set({ hasCompletedGuide: true }).where(eq(user.id, currentUser.id));
  return NextResponse.json({ ok: true });
}
