import { getUserBankInfo, updateBankInfo } from "@/app/db/actions";
import { getAuthenticatedUser } from "@/lib/require-user";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
  try {
    const bankInfo = await getUserBankInfo(user.id);
    return NextResponse.json({ message: "Fetched bank details", bankInfo });
  } catch (error) {
    console.error("Failed to fetch bank details", error);
    return NextResponse.json({ message: "An error occurred" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
  const { accountName, accountNumber, bankName, currency } = await req.json();
  if (!accountName || !accountNumber || !bankName || !currency) return NextResponse.json({ message: "Missing bank details" }, { status: 400 });
  try {
    await updateBankInfo({ user_id: user.id, bank_name: bankName, account_number: Number(accountNumber), account_name: accountName, currency });
    return NextResponse.json({ message: "Bank Details Updated!" }, { status: 201 });
  } catch (error) {
    console.error("Failed to update bank details", error);
    return NextResponse.json({ message: "An error occurred" }, { status: 500 });
  }
}
