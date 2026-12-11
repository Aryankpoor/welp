import { NextRequest, NextResponse } from "next/server";
import { getSingleCustomer } from "@/app/db/actions";
import { getAuthenticatedUser } from "@/lib/require-user";

export async function GET(req: NextRequest) {
   const user = await getAuthenticatedUser(req.headers);
   if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
   const customerName = req.nextUrl.searchParams.get("name");
   if (!customerName) return NextResponse.json({ message: "Customer name is required" }, { status: 400 });
    
	try {
		const customer = await getSingleCustomer(customerName, user.id)
        return NextResponse.json({ message: "Customer retrieved successfully!", customer }, { status: 200 });
	} catch (err) {
		return NextResponse.json(
			{ message: "An error occurred", err },
			{ status: 400 }
		);
	}
}
