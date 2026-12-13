import { getUserBankInfo, updateBankInfo } from "@/app/db/actions";
import { getAuthenticatedUser } from "@/lib/require-user";
import { NextRequest, NextResponse } from "next/server";

const UPI_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{1,255}@[A-Za-z][A-Za-z0-9.-]{1,63}$/;

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });

  try {
    const bankInfo = await getUserBankInfo(user.id);
    return NextResponse.json({ message: "Fetched payment details", bankInfo: bankInfo.map(({ invoice_logo_object_key, ...item }) => ({ ...item, invoice_logo_url: invoice_logo_object_key ? "/api/settings/invoice-logo" : null })) });
  } catch (error) {
    console.error("Failed to fetch payment details", error);
    return NextResponse.json({ message: "An error occurred" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });

  try {
    const { accountName, accountInformation, upiId, currency, showUpiIdOnInvoice } = await req.json();
    const normalizedAccountName = typeof accountName === "string" ? accountName.trim() : "";
    const normalizedAccountInformation = typeof accountInformation === "string" ? accountInformation.trim() : "";
    const normalizedUpiId = typeof upiId === "string" ? upiId.trim() : "";
    const normalizedCurrency = typeof currency === "string" ? currency.trim() : "";

    if (!normalizedAccountName || !normalizedCurrency) {
      return NextResponse.json({ message: "Account name and currency are required." }, { status: 400 });
    }
    if (normalizedAccountInformation.length > 4000) {
      return NextResponse.json({ message: "Payment information must be 4,000 characters or less." }, { status: 400 });
    }

    const isIndian = user.nationality?.trim().toLowerCase() === "india";
    if (normalizedUpiId && !isIndian) {
      return NextResponse.json({ message: "UPI details are available only to users who selected India as their nationality." }, { status: 403 });
    }
    if (normalizedUpiId && !UPI_ID_PATTERN.test(normalizedUpiId)) {
      return NextResponse.json({ message: "Enter a UPI ID in the format name@provider." }, { status: 400 });
    }

    await updateBankInfo({
      user_id: user.id,
      account_information: normalizedAccountInformation,
      upi_id: isIndian && normalizedUpiId ? normalizedUpiId : null,
      account_name: normalizedAccountName,
      currency: normalizedCurrency,
      show_upi_id_on_invoice: isIndian && showUpiIdOnInvoice !== false,
    });
    return NextResponse.json({ message: "Payment details updated." }, { status: 201 });
  } catch (error) {
    console.error("Failed to update payment details", error);
    return NextResponse.json({ message: "An error occurred" }, { status: 500 });
  }
}
