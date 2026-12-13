import { GetObjectCommand } from "@aws-sdk/client-s3";
import { NextRequest, NextResponse } from "next/server";
import { getInvoiceProof, getSingleInvoice, getUserBankInfo, getUserNationality, updateInvoiceProofReview } from "@/app/db/actions";
import { getAuthenticatedUser } from "@/lib/require-user";
import { getR2Bucket, getR2Client, isR2Configured } from "@/lib/r2";
import { reviewPaymentProof } from "@/lib/payment-proof-review";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest, { params }: { params: { id: string; proofId: string } }) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  if (!isR2Configured()) return NextResponse.json({ message: "Proof storage is not configured." }, { status: 503 });
  const invoiceId = Number(params.id);
  const proofId = Number(params.proofId);
  if (!Number.isInteger(invoiceId) || invoiceId < 1 || !Number.isInteger(proofId) || proofId < 1) {
    return NextResponse.json({ message: "Invalid invoice or proof." }, { status: 400 });
  }

  const [invoice] = await getSingleInvoice(invoiceId, user.id);
  if (!invoice) return NextResponse.json({ message: "Invoice not found." }, { status: 404 });
  const proof = await getInvoiceProof(proofId, invoiceId);
  if (!proof?.uploaded) return NextResponse.json({ message: "Uploaded proof not found." }, { status: 404 });
  if (proof.ai_review_status === "processing") return NextResponse.json({ message: "This proof is already being reviewed." }, { status: 409 });

  await updateInvoiceProofReview(proof.id, invoice.id, { status: "processing", result: null, reviewedAt: null });
  try {
    const [bankInfo, nationality, file] = await Promise.all([
      getUserBankInfo(user.id),
      getUserNationality(user.id),
      getR2Client().send(new GetObjectCommand({ Bucket: getR2Bucket(), Key: proof.object_key })),
    ]);
    const bytes = await file.Body?.transformToByteArray();
    if (!bytes) throw new Error("Proof file could not be read.");
    const paymentInfo = bankInfo[0];
    const mayCompareUpi = nationality?.trim().toLowerCase() === "india" && paymentInfo?.currency === "₹";
    const result = await reviewPaymentProof({
      bytes,
      contentType: proof.content_type,
      expectedAmount: Number(invoice.total_amount),
      currency: paymentInfo?.currency ?? "",
      expectedUpiId: mayCompareUpi ? paymentInfo?.upi_id : null,
    });
    await updateInvoiceProofReview(proof.id, invoice.id, { status: "complete", result: JSON.stringify(result), reviewedAt: new Date() });
    return NextResponse.json({ message: "AI review completed. Verify the transfer independently.", review: result });
  } catch (error) {
    console.error("Payment proof AI review unavailable", error);
    const fallback = { assessment: "unable_to_assess", summary: "AI review could not be completed. Please inspect the proof manually." };
    await updateInvoiceProofReview(proof.id, invoice.id, { status: "unavailable", result: JSON.stringify(fallback), reviewedAt: null });
    return NextResponse.json({ message: fallback.summary }, { status: 503 });
  }
}
