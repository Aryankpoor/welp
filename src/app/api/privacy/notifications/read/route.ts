import { NextRequest, NextResponse } from "next/server";
import { markUserNotificationsRead } from "@/app/db/actions";
import { getAuthenticatedUser } from "@/lib/require-user";

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  const body = await req.json();
  const ids = Array.isArray(body.ids) ? body.ids.filter((id: unknown): id is string => typeof id === "string").slice(0, 20) : [];
  await markUserNotificationsRead(user.id, ids);
  return NextResponse.json({ ok: true });
}
