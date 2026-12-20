import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { getAuthenticatedUser } from "@/lib/require-user";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
  try {
    const contentLength = Number(req.headers.get("content-length") ?? 0);
    if (contentLength > 16_384) return NextResponse.json({ message: "Request is too large." }, { status: 413 });
    const body = await req.json().catch(() => null);
    const fileUrl = body && typeof body.fileUrl === "string" ? body.fileUrl : "";
    let source: URL;
    try { source = new URL(fileUrl); } catch { return NextResponse.json({ message: "Invalid invoice source." }, { status: 400 }); }
    const permittedHosts = (process.env.INVOICE_SOURCE_HOSTS ?? "").split(",").map((host) => host.trim().toLowerCase()).filter(Boolean);
    const r2Host = process.env.R2_ACCOUNT_ID ? `${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`.toLowerCase() : "";
    if (source.protocol !== "https:" || source.username || source.password || ![...permittedHosts, r2Host].filter(Boolean).includes(source.hostname.toLowerCase())) {
      return NextResponse.json({ message: "Invoice source host is not allowed." }, { status: 400 });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);
    const response = await fetch(source, { redirect: "error", signal: controller.signal, headers: { Accept: "text/plain, application/pdf, image/jpeg, image/png" } }).finally(() => clearTimeout(timeout));
    if (!response.ok || !response.body) return NextResponse.json({ message: "Invoice source could not be read." }, { status: 400 });
    const declaredLength = Number(response.headers.get("content-length") ?? 0);
    if (declaredLength > 2 * 1024 * 1024) return NextResponse.json({ message: "Invoice file exceeds the 2 MB processing limit." }, { status: 413 });
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > 2 * 1024 * 1024) { await reader.cancel(); return NextResponse.json({ message: "Invoice file exceeds the 2 MB processing limit." }, { status: 413 }); }
      chunks.push(value);
    }
    const fileContent = new TextDecoder("utf-8", { fatal: false }).decode(Buffer.concat(chunks));

    const extractionPrompt = `Extract the following information from this invoice and format it as JSON: date, invoice number, total amount, vendor name, and line items. Here's the invoice content:\n\n${fileContent}`;

    const extractionResponse = await openai.completions.create({
      model: "text-davinci-002",
      prompt: extractionPrompt,
      max_tokens: 500,
    });

    const extractedText =
      extractionResponse.choices[0].text?.trim() || "{}";

    const summarizationPrompt = `Summarize the key details of this invoice in a short paragraph:\n\n${extractedText}`;

    const summarizationResponse = await openai.completions.create({
      model: "text-davinci-002",
      prompt: summarizationPrompt,
      max_tokens: 150,
    });

    const summary =
      summarizationResponse.choices[0].text?.trim() || "";

    return NextResponse.json({
      text: extractedText,
      summary,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Error processing invoice" },
      { status: 500 }
    );
  }
}
