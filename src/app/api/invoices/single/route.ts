import { NextRequest, NextResponse } from "next/server";
import { getSingleInvoice } from "@/app/db/actions";
import { getAuthenticatedUser } from "@/lib/require-user";

export async function GET(req: NextRequest) {
   const user = await getAuthenticatedUser(req.headers);
   if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
   const invoiceID = req.nextUrl.searchParams.get("id");
   if (!invoiceID || !Number.isInteger(Number(invoiceID))) return NextResponse.json({ message: "Invalid invoice id" }, { status: 400 });
    
	try {
		const invoice = await getSingleInvoice(Number(invoiceID), user.id);
        return NextResponse.json({ message: "Inovice retrieved successfully!", invoice }, { status: 200 });
	} catch (err) {
		return NextResponse.json(
			{ message: "An error occurred", err },
			{ status: 400 }
		);
	}
}
