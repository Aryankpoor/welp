import { DeleteObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { NextRequest, NextResponse } from "next/server";
import { deleteInvoiceProof, getInvoiceProof, getSingleInvoice } from "@/app/db/actions";
import { getAuthenticatedUser } from "@/lib/require-user";
import { getR2Bucket, getR2Client, isR2Configured } from "@/lib/r2";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, { params }: { params: { id: string; proofId: string } }) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
  if (!isR2Configured()) return NextResponse.json({ message: "Proof storage is not configured." }, { status: 503 });
  const invoiceId = Number(params.id);
  const proofId = Number(params.proofId);
  if (!Number.isInteger(invoiceId) || !Number.isInteger(proofId)) return NextResponse.json({ message: "Invalid file request." }, { status: 400 });
  try {
    const [invoice] = await getSingleInvoice(invoiceId, user.id);
    if (!invoice) return NextResponse.json({ message: "Invoice not found." }, { status: 404 });
    const proof = await getInvoiceProof(proofId, invoiceId);
    if (!proof?.uploaded) return NextResponse.json({ message: "Proof file not found." }, { status: 404 });
    const result = await getR2Client().send(new GetObjectCommand({ Bucket: getR2Bucket(), Key: proof.object_key }));
    const bytes = await result.Body?.transformToByteArray();
    if (!bytes) return NextResponse.json({ message: "Proof file could not be read." }, { status: 404 });
    const safeName = proof.file_name.replace(/[\r\n"\\]/g, "_");
    return new Response(Buffer.from(bytes), {
      headers: {
        "Content-Type": proof.content_type,
        "Content-Length": String(bytes.byteLength),
        "Content-Disposition": `attachment; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(proof.file_name)}`,
        "Cache-Control": "private, no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Unable to download proof file", error);
    return NextResponse.json({ message: "Proof file could not be downloaded." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string; proofId: string } }) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
  if (!isR2Configured()) return NextResponse.json({ message: "Proof storage is not configured." }, { status: 503 });
  const invoiceId = Number(params.id);
  const proofId = Number(params.proofId);
  if (!Number.isInteger(invoiceId) || !Number.isInteger(proofId)) return NextResponse.json({ message: "Invalid file request." }, { status: 400 });
  try {
    const [invoice] = await getSingleInvoice(invoiceId, user.id);
    if (!invoice) return NextResponse.json({ message: "Invoice not found." }, { status: 404 });
    const proof = await getInvoiceProof(proofId, invoiceId);
    if (!proof) return NextResponse.json({ message: "Proof file not found." }, { status: 404 });
    await getR2Client().send(new DeleteObjectCommand({ Bucket: getR2Bucket(), Key: proof.object_key }));
    await deleteInvoiceProof(proof.id, invoiceId);
    return NextResponse.json({ message: "Payment proof deleted." });
  } catch (error) {
    console.error("Unable to delete proof file", error);
    return NextResponse.json({ message: "Payment proof could not be deleted." }, { status: 500 });
  }
}
