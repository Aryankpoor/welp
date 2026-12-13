import { NextRequest, NextResponse } from "next/server";
import { getInvoiceProofs, getSingleInvoice } from "@/app/db/actions";
import { getAuthenticatedUser } from "@/lib/require-user";

export async function GET(req: NextRequest) {
   const user = await getAuthenticatedUser(req.headers);
   if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
   const invoiceID = req.nextUrl.searchParams.get("id");
   if (!invoiceID || !Number.isInteger(Number(invoiceID))) return NextResponse.json({ message: "Invalid invoice id" }, { status: 400 });
    
	try {
		const invoice = await getSingleInvoice(Number(invoiceID), user.id);
        const proofs = invoice[0] ? await getInvoiceProofs(invoice[0].id) : [];
        return NextResponse.json({
          message: "Invoice retrieved successfully!",
          invoice,
          proofs: proofs.filter((proof) => proof.uploaded).map(({ id, file_name, content_type, file_size, created_at, ai_review_consent, ai_review_status, ai_review_result, ai_reviewed_at }) => ({ id, file_name, content_type, file_size, created_at, ai_review_consent, ai_review_status, ai_review_result, ai_reviewed_at })),
        }, { status: 200 });
	} catch (err) {
		return NextResponse.json(
			{ message: "An error occurred", err },
			{ status: 400 }
		);
	}
}
