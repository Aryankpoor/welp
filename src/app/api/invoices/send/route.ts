import { invoiceSender } from "@/lib/mail-addresses";
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import EmailTemplate from "@/app/emails/email";
import { getSingleCustomer, getSingleInvoice, getUserBankInfo, markInvoiceSent } from "@/app/db/actions";
import { getAuthenticatedUser } from "@/lib/require-user";
import { formatInvoiceNumber } from "@/lib/invoice-number";
import { checkRequestRateLimit } from "@/lib/request-rate-limit";

const configuredSender = invoiceSender();

if (!process.env.RESEND_API_KEY) {
  throw new Error("RESEND_API_KEY is not set");
}
const resend = new Resend(process.env.RESEND_API_KEY);
const fromEmail = configuredSender || "Welp <onboarding@resend.dev>";

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req.headers);
    if (!user) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
    const rate = await checkRequestRateLimit({ request: req, scope: "invoice-email-send", identity: user.id, limit: 10, windowSeconds: 60 * 60 });
    if (!rate.allowed) return NextResponse.json({ message: "You have reached the invoice email sending limit. Please try again later." }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
    const { invoiceID } = await req.json();
    const id = Number(invoiceID);
    if (!Number.isInteger(id) || id < 1) {
      return NextResponse.json({ message: "Invalid invoice id" }, { status: 400 });
    }

    const [invoice] = await getSingleInvoice(id, user.id);
    if (!invoice) return NextResponse.json({ message: "Invoice not found" }, { status: 404 });
    const [customer] = await getSingleCustomer(invoice.customer_id, user.id);
    const [bankInfo] = await getUserBankInfo(user.id);
    if (!customer || !bankInfo) {
      return NextResponse.json({ message: "Invoice details are incomplete" }, { status: 400 });
    }

    const parsedItems = JSON.parse(invoice.items);
    const hasUpiPaymentLink = user.nationality?.trim().toLowerCase() === "india" && Boolean(bankInfo.upi_id) && bankInfo.currency === "₹" && Boolean(invoice.payment_token);
    const publicBaseUrl = (process.env.WELP_APP_URL || req.nextUrl.origin).replace(/\/+$/, "");
    const paymentUrl = invoice.payment_token ? `${publicBaseUrl}/pay/${invoice.payment_token}` : null;
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [customer.email],
      replyTo: user.emailVerified ? user.email : undefined,
      subject: `Invoice ${formatInvoiceNumber(String(invoiceID))} from ${bankInfo.account_name}: ${invoice.title}`,
      react: EmailTemplate({
        invoiceID: String(invoiceID),
        items: parsedItems,
        amount: Number(invoice.total_amount),
        issuerName: bankInfo.account_name,
        accountInformation: bankInfo.account_information,
        upiId: hasUpiPaymentLink ? bankInfo.upi_id : null,
        currency: invoice.currency || bankInfo.currency,
        invoiceTitle: invoice.title,
        paymentUrl,
        paymentLinkExpiresAt: invoice.payment_link_expires_at,
        dueDate: invoice.due_date,
        logoUrl: invoice.payment_token ? `${publicBaseUrl}/api/public/pay/${invoice.payment_token}/logo` : null,
      }),
    });

    if (error) {
      console.error("Resend API error:", error);
      return NextResponse.json(
        { message: "Email not sent!", error: error.message },
        { status: 500 },
      );
    }

    await markInvoiceSent(id, user.id);

    return NextResponse.json({ message: "Email delivered!", data }, { status: 200 });
  } catch (error) {
    console.error("Error sending email:", error);
    return NextResponse.json(
      { message: "Email not sent!", error: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    );
  }
}
