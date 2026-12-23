import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const admin = await getAdminSession(request.headers);
  return NextResponse.json({ admin: Boolean(admin) }, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
