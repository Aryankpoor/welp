import { deleteCustomer } from "@/app/db/actions";
import { getAuthenticatedUser } from "@/lib/require-user";
import { NextRequest, NextResponse } from "next/server";

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
  const id = Number(params.id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ message: "Invalid customer id" }, { status: 400 });
  try {
    await deleteCustomer(id, user.id);
    return NextResponse.json({ message: "Customer deleted!" });
  } catch (error) {
    console.error("Failed to delete customer", error);
    return NextResponse.json({ message: "An error occurred" }, { status: 500 });
  }
}
