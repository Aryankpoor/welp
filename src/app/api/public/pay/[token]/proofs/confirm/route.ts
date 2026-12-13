import { CopyObjectCommand, DeleteObjectCommand, GetObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { NextRequest, NextResponse } from "next/server";
import { finalizeInvoiceProofUpload, getInvoiceByPaymentToken, getInvoiceProof, getUserBankInfo, getUserNationality } from "@/app/db/actions";
import { getR2Bucket, getR2Client, isR2Configured } from "@/lib/r2";
import { isPaymentProofType } from "@/lib/proof-files";
import { reviewPaymentProof } from "@/lib/payment-proof-review";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest, { params }: { params: { token: string } }) {
  try {
    if (!isR2Configured()) return NextResponse.json({ message: "Secure proof uploads are being configured." }, { status: 503 });
    const invoice = await getInvoiceByPaymentToken(params.token);
    if (!invoice) return NextResponse.json({ message: "Payment page not found." }, { status: 404 });
    const proofId = Number((await req.json()).proofId);
    if (!Number.isInteger(proofId) || proofId < 1) return NextResponse.json({ message: "Invalid proof file." }, { status: 400 });
    const proof = await getInvoiceProof(proofId, invoice.id);
    if (!proof) return NextResponse.json({ message: "Proof file not found." }, { status: 404 });
    if (proof.uploaded) return NextResponse.json({ message: "Proof file is already attached." });

    const client = getR2Client();
    const head = await client.send(new HeadObjectCommand({ Bucket: getR2Bucket(), Key: proof.object_key }));
    if (head.ContentLength !== proof.file_size || head.ContentType !== proof.content_type) {
      return NextResponse.json({ message: "The uploaded file did not match its declared type or size." }, { status: 400 });
    }
    const range = await client.send(new GetObjectCommand({ Bucket: getR2Bucket(), Key: proof.object_key, Range: "bytes=0-15" }));
    const signature = await range.Body?.transformToByteArray();
    if (!signature || !isPaymentProofType(signature, proof.content_type)) {
      return NextResponse.json({ message: "This file does not appear to be a supported image or PDF." }, { status: 400 });
    }
    let review: { status: string; result: string | null; reviewedAt: Date | null } = { status: "not_requested", result: null, reviewedAt: null };
    if (proof.ai_review_consent) {
      try {
        const [paymentInfo, nationality, fullObject] = await Promise.all([
          getUserBankInfo(invoice.owner_id),
          getUserNationality(invoice.owner_id),
          client.send(new GetObjectCommand({ Bucket: getR2Bucket(), Key: proof.object_key })),
        ]);
        const bytes = await fullObject.Body?.transformToByteArray();
        if (!bytes) throw new Error("Proof file could not be read for review");
        const ownerPaymentInfo = paymentInfo[0];
        const canCompareUpi = nationality?.trim().toLowerCase() === "india" && ownerPaymentInfo?.currency === "₹";
        const result = await reviewPaymentProof({
          bytes,
          contentType: proof.content_type,
          expectedAmount: Number(invoice.total_amount),
          currency: ownerPaymentInfo?.currency ?? "",
          expectedUpiId: canCompareUpi ? ownerPaymentInfo?.upi_id : null,
        });
        review = { status: "complete", result: JSON.stringify(result), reviewedAt: new Date() };
      } catch (error) {
        console.error("Payment proof AI review unavailable", error);
        review = { status: "unavailable", result: JSON.stringify({ summary: "AI review could not be completed. Please inspect the proof manually.", assessment: "unable_to_assess" }), reviewedAt: null };
      }
    }
    const finalKey = proof.object_key.replace(/^pending\//, "");
    await client.send(new CopyObjectCommand({
      Bucket: getR2Bucket(),
      Key: finalKey,
      CopySource: `${getR2Bucket()}/${proof.object_key.split("/").map(encodeURIComponent).join("/")}`,
      ContentType: proof.content_type,
      MetadataDirective: "REPLACE",
    }));
    await client.send(new DeleteObjectCommand({ Bucket: getR2Bucket(), Key: proof.object_key }));
    await finalizeInvoiceProofUpload(proof.id, invoice.id, finalKey, review);
    return NextResponse.json({ message: "Proof attached." });
  } catch (error) {
    console.error("Unable to confirm proof upload", error);
    return NextResponse.json({ message: "Could not confirm the uploaded file." }, { status: 500 });
  }
}
