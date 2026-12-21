import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const title = "Free Invoice Generator for Freelancers and Small Businesses";
const description = "Bill clients for projects, hourly work or recurring services with Welp. Create a free invoice without an account or save customer records in a workspace.";
const path = "/invoice-generator-for-freelancers";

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
        <h1 className="page-title">Free invoice generator for freelancers and small businesses</h1>
        <p className="page-description max-w-3xl">Welp helps freelancers, independent professionals and small businesses prepare invoices, save PDFs and email clients. Use the one-time tool for occasional work, or a free workspace if you need reusable customer details and invoice history.</p>
        <Button asChild className="mt-6"><Link href="/quick-invoice">Create a free invoice <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
      </header>

      <section className="surface-panel p-6 sm:p-8">
        <h2 className="text-xl font-semibold">How to invoice for different kinds of work</h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">Choose line items that match the billing arrangement you agreed with your client. These examples are fictional, in USD, and exclude any applicable adjustments.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border p-4"><h3 className="font-semibold">Fixed-price project</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Website design, quantity 1 at $450 = $450. Name the agreed deliverable rather than simply writing “services.”</p></div>
          <div className="rounded-lg border border-border p-4"><h3 className="font-semibold">Hourly work</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Eight consulting hours at $60 = $480. Guest invoices require whole-number quantities; for fractional hours, use an agreed calculated fee as one line item and describe the hours.</p></div>
          <div className="rounded-lg border border-border p-4"><h3 className="font-semibold">Milestone billing</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Invoice $300 for a completed first milestone. Issue a separate invoice for later milestones when due, according to the contract.</p></div>
          <div className="rounded-lg border border-border p-4"><h3 className="font-semibold">Small-business sale</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Five items at $20 each = $100. Add distinct products as separate lines and identify any required purchase order details.</p></div>
        </div>
      </section>
      <section className="surface-panel mt-6 p-6 sm:p-8">
        <h2 className="text-xl font-semibold">One-time invoicing or a saved workspace?</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border p-5"><h3 className="font-semibold">One-off jobs</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">No account is needed. Enter your sender and customer details, title, currency and line items. Preview and save a PDF, or verify your sender email before sending. Keep your own copy.</p><Link href="/quick-invoice" className="mt-4 inline-block text-sm font-medium underline underline-offset-4">Start without signing up</Link></div>
          <div className="rounded-lg border border-border p-5"><h3 className="font-semibold">Repeat clients and regular billing</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Save customer records, keep invoice history, set payment instructions and record full or partial payments after checking incoming funds. Create each invoice when it is due; automatic recurring invoice generation is not promised.</p><Link href="/sign-up" className="mt-4 inline-block text-sm font-medium underline underline-offset-4">Create a free workspace</Link></div>
        </div>
      </section>
      <section className="surface-panel mt-6 p-6 sm:p-8">
        <h2 className="text-xl font-semibold">A simple client billing routine</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6 text-muted-foreground"><li>Agree the scope, price, currency, billing date and payment deadline before work begins.</li><li>Keep a record of approved hours, deliverables, or quantities.</li><li>Use a descriptive invoice title and clear line items, and confirm who actually handles the client’s billing.</li><li>Save the issued invoice, then follow up with the same invoice number if payment is late.</li><li>Confirm receipt in your own payment account before recording payment. Welp does not process payments.</li></ol>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">If you need specialized tax or statutory invoice fields, check that your chosen invoicing workflow supports them. Welp does not certify compliance.</p>
      </section>
      <section className="surface-panel mt-6 p-6 sm:p-8">
        <h2 className="text-xl font-semibold">Related invoice resources</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground"><li><Link href="/guides/how-to-create-an-invoice" className="underline underline-offset-4">How to create an invoice</Link></li><li><Link href="/guides/how-to-save-an-invoice-as-pdf" className="underline underline-offset-4">How to create and save a PDF invoice for free</Link></li><li><Link href="/guides/how-to-send-an-invoice-by-email" className="underline underline-offset-4">How to send an invoice by email</Link></li><li><Link href="/invoice-template" className="underline underline-offset-4">Free blank invoice template</Link></li></ul>
      </section>
    </main>
  );
}
