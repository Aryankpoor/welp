import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const title = "Free Blank Invoice Template – Editable Text Download";
const description = "Download a free editable plain-text invoice template for services or goods. Fill in billing details, line items and totals, or create a formatted PDF with Welp.";
const path = "/invoice-template";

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
        <h1 className="page-title">Free blank invoice template</h1>
        <p className="page-description max-w-3xl">Use this free blank invoice template to enter your billing information in any text editor or word processor. It is an editable plain-text file, not an Excel workbook or fillable PDF. If you want automatic line totals and a formatted PDF, use the free Welp invoice generator instead.</p>
        <Button asChild className="mt-6"><Link href="/quick-invoice">Create a formatted invoice <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
      </header>

      <section className="surface-panel p-6 sm:p-8">
        <h2 className="text-xl font-semibold">Download or copy the basic invoice template</h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">The template is intentionally blank and includes placeholders for optional information. Fill or remove the placeholders that apply to your transaction.</p>
        <Button asChild variant="outline" className="mt-5"><a href="/templates/welp-invoice-template.txt" download="welp-invoice-template.txt">Download editable text template</a></Button>
        <pre className="mt-5 whitespace-pre-wrap break-words rounded-lg border border-border bg-background p-4 text-sm leading-6">{"INVOICE\n\nInvoice number: [unique reference]\nIssue date: [date]\nDue date: [if agreed]\nCurrency: [currency]\n\nFrom: [your name or business]\nContact: [email / phone]\nAddress / identifiers: [if applicable]\n\nBill to: [customer name]\nContact: [customer email]\nBilling address: [if applicable]\nOrder reference: [if applicable]\n\nDescription | Quantity | Unit price | Amount\n[Item 1]    | [qty]    | [price]    | [amount]\n[Item 2]    | [qty]    | [price]    | [amount]\n\nSubtotal: [amount]\nAdjustments, taxes or charges (if applicable): [details and amount]\nTotal due: [amount and currency]\n\nPayment terms / instructions: [agreed details]\nNotes: [optional]\n"}</pre>
      </section>
      <section className="surface-panel mt-6 p-6 sm:p-8">
        <h2 className="text-xl font-semibold">How to customize the blank invoice</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6 text-muted-foreground"><li>Download the text file and open it in your preferred editor.</li><li>Replace the bracketed placeholders and add or remove line items.</li><li>Calculate quantity multiplied by unit price for each entry, add the line amounts and account for applicable adjustments.</li><li>Check local and customer-specific requirements, including any mandatory information, before using the template.</li><li>Save an editable copy for yourself and export or print a PDF if your editor supports it.</li></ol>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">The text template does not calculate totals automatically or validate tax requirements. Use the <Link href="/quick-invoice" className="underline underline-offset-4">online invoice generator</Link> to calculate line totals and produce a formatted invoice. The guest tool does not include dedicated fields for every item in this general template.</p>
      </section>
      <section className="surface-panel mt-6 p-6 sm:p-8">
        <h2 className="text-xl font-semibold">Adapt your invoice for the way you bill</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2"><div className="rounded-lg border border-border p-4"><h3 className="font-semibold">Service invoice</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Add the service period, deliverable or agreed hours. Example: editing, 4 hours × $50 = $200.</p></div><div className="rounded-lg border border-border p-4"><h3 className="font-semibold">Product invoice</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Identify each product and quantity. Example: notebooks, 10 × $4 = $40. Include agreed shipment or order references if needed.</p></div></div>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">Examples are illustrative before any applicable adjustments. This is a general-purpose template, not a certified tax invoice format.</p>
      </section>
      <section className="surface-panel mt-6 p-6 sm:p-8">
        <h2 className="text-xl font-semibold">Related invoice resources</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground"><li><Link href="/guides/how-to-create-an-invoice" className="underline underline-offset-4">How to create an invoice</Link></li><li><Link href="/invoice-generator-for-freelancers" className="underline underline-offset-4">Free invoice generator for freelancers and small businesses</Link></li><li><Link href="/guides/how-to-save-an-invoice-as-pdf" className="underline underline-offset-4">How to create and save a PDF invoice for free</Link></li><li><Link href="/guides/how-to-send-an-invoice-by-email" className="underline underline-offset-4">How to send an invoice by email</Link></li></ul>
      </section>
    </main>
  );
}
