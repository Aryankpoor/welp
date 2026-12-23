import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { runReportingQuery, validateReportingQuery } from "@/lib/admin-query";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin !== new URL(request.url).origin) {
    return NextResponse.json({ error: "Request origin is invalid." }, { status: 403 });
  }
  const admin = await getAdminSession(request.headers);
  if (!admin || Date.now() - admin.verifiedAt.getTime() > 5 * 60_000) {
    return NextResponse.json({ error: "Verify your passkey again before running a query." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  if (typeof body?.query !== "string") {
    return NextResponse.json({ error: "Enter a SQL query." }, { status: 400 });
  }

  try {
    validateReportingQuery(body.query);
  } catch (error) {
    const message = error instanceof Error && !error.message.includes("\n") ? error.message : "Check the SELECT query syntax.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  try {
    const result = await runReportingQuery(body.query);
    console.info("Admin custom reporting query completed", { rows: result.rows.length });
    return NextResponse.json(result, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    console.info("Admin custom reporting query failed");
    return NextResponse.json({ error: "The query failed. Check the view, columns, and reporting connection." }, { status: 422 });
  }
}
