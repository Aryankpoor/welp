import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const title = "How to Send an Invoice by Email – Free Invoice Email Guide";
const description = "Learn how to email an invoice professionally, with a sample subject and message, delivery checklist, and Welp’s free no-sign-up invoice sending workflow.";
const path = "/guides/how-to-send-an-invoice-by-email";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: { title: title + " | Welp", description, url: path, siteName: "Welp", type: "website" },
  twitter: { card: "summary", title: title + " | Welp", description },
};

export default function InvoiceResource() {
  return (
    <main className="workspace-page max-w-5xl">
      <Link href="/documentation" className="mb-5 inline-flex text-sm text-muted-foreground underline-offset-4 hover:underline">Welp documentation and guides</Link>
      <header className="mb-8">
        <h1 className="page-title">How to send an invoice by email</h1>
        <p className="page-description max-w-3xl">To email an invoice, prepare and review the billing document, confirm the customer’s email address, and send it with a clear reference and payment deadline. With Welp, you can send a formatted invoice directly after verifying your sender email, or save a PDF and attach it to your own email.</p>
        <Button asChild className="mt-6"><Link href="/quick-invoice">Create and email an invoice <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
      </header>

      <section className="surface-panel p-6 sm:p-8">
        <h2 className="text-xl font-semibold">Send an invoice from Welp without an account</h2>
        <ol className="mt-5 list-decimal space-y-3 pl-5 text-sm leading-6 text-muted-foreground"><li>Open the one-time invoice generator and enter your name and source email, the customer’s name and email, and the details of the work or goods.</li><li>Choose Verify source email and enter the code sent to your own inbox. You must control this email address.</li><li>Preview the invoice and check the recipient, line items, currency and total.</li><li>Confirm the authorization checkbox and send to the customer. Only send an invoice to a recipient authorized to receive it; sending is rate limited.</li><li>Keep a PDF for your records. The formatted email identifies you and uses your verified source address for replies; guest invoices are not stored in account history.</li></ol>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">Verification is not necessary if you only want to preview and download an invoice. Direct sending is not a guarantee that a message reached the customer’s inbox.</p>
      </section>
      <section className="surface-panel mt-6 p-6 sm:p-8">
        <h2 className="text-xl font-semibold">Invoice email example for your own mail client</h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">If you prefer to send a PDF yourself, use this fictional sample message. Replace all details and attach the actual invoice before sending. This example is not the automatic Welp email template.</p>
        <div className="mt-4 rounded-lg border border-border bg-background p-5 text-sm leading-7"><p><strong>Subject:</strong> Invoice INV-002 — December editing services</p><div className="mt-4 space-y-3"><p>Hello Alex,</p><p>Please find attached invoice INV-002 for the editing services completed in December. The total is USD 200, due on 15 January 2027, as agreed.</p><p>Please refer to the payment instructions we agreed on. Let me know if you need any clarification or have trouble opening the document.</p><p>Thank you,<br />Your name</p></div></div>
        <Link href="/guides/how-to-save-an-invoice-as-pdf" className="mt-4 inline-block text-sm font-medium underline underline-offset-4">Learn how to save a PDF invoice</Link>
      </section>
      <section className="surface-panel mt-6 p-6 sm:p-8">
        <h2 className="text-xl font-semibold">If a customer does not receive the invoice</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground"><li>Confirm the spelling of the billing address and whether the customer has a designated accounts-payable inbox.</li><li>Ask them to check spam or filtered mail. Do not repeatedly send unsolicited copies.</li><li>If your sender verification code is missing, check your own spam folder, confirm the address and use the new-code option if necessary.</li><li>If direct email sending is temporarily unavailable or rate limited, save the invoice as a PDF and deliver it using an agreed channel.</li></ul>
        <h3 className="mt-6 font-semibold">Following up on payment</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Refer to the same invoice number and agreed due date in a polite follow-up. For saved invoices, read Welp’s <Link href="/documentation/proof-and-status" className="underline underline-offset-4">payment status guide</Link>. Always confirm payment independently, not just from an email or customer screenshot.</p>
      </section>
      <section className="surface-panel mt-6 p-6 sm:p-8">
        <h2 className="text-xl font-semibold">Related invoice resources</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground"><li><Link href="/guides/how-to-create-an-invoice" className="underline underline-offset-4">How to create an invoice</Link></li><li><Link href="/invoice-generator-for-freelancers" className="underline underline-offset-4">Free invoice generator for freelancers and small businesses</Link></li><li><Link href="/guides/how-to-save-an-invoice-as-pdf" className="underline underline-offset-4">How to create and save a PDF invoice for free</Link></li><li><Link href="/invoice-template" className="underline underline-offset-4">Free blank invoice template</Link></li></ul>
      </section>
    </main>
  );
}
