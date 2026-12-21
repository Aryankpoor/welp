import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const title = "How to Create an Invoice – Step-by-Step Guide";
const description = "Learn how to create an invoice, what details to include, how to calculate the total, and how to send it. Follow a worked example and free invoice checklist.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/guides/how-to-create-an-invoice" },
  openGraph: { title: title + " | Welp", description, url: "/guides/how-to-create-an-invoice", siteName: "Welp", type: "article" },
  twitter: { card: "summary", title: title + " | Welp", description },
};

export default function HowToCreateAnInvoice() {
  return (
    <main className="workspace-page max-w-5xl">
      <Link href="/documentation" className="mb-5 inline-flex text-sm text-muted-foreground underline-offset-4 hover:underline">Welp documentation and guides</Link>
      <header className="mb-8">
        <h1 className="page-title">How to create an invoice</h1>
        <p className="page-description max-w-3xl">An invoice is a document that tells a customer what they owe for goods or services. To create one, add your billing details, your customer’s details, an invoice number and issue date, the items being billed, the amount due and any agreed payment terms. Then review it and send a copy to your customer.</p>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">This guide is for anyone billing a customer, from freelancers and independent sellers to small businesses.</p>
        <Button asChild className="mt-6"><Link href="/quick-invoice">Create a free invoice <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
      </header>

      <section className="surface-panel p-6 sm:p-8">
        <h2 className="text-xl font-semibold">How to make an invoice in 6 steps</h2>
        <ol className="mt-5 list-decimal space-y-5 pl-5 marker:font-semibold">
          <li><h3 className="font-semibold">Add your business or personal details</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">Enter the name you bill under and your contact information. Include your address and any business identifiers that are required for your invoice.</p></li>
          <li><h3 className="font-semibold">Enter the customer’s details</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">Use the correct billing name, email and billing address, where applicable. Check whether the customer needs a purchase order reference or other details.</p></li>
          <li><h3 className="font-semibold">Assign an invoice number and date</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">Use a unique number to identify the invoice and record the date it is issued. If you agreed to a payment deadline, include the due date. Welp generates an invoice identifier when you preview a one-time invoice.</p></li>
          <li><h3 className="font-semibold">List the goods or services</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">Describe each item clearly, enter the quantity and unit price, and select the agreed currency. For hourly work, the quantity can be the number of hours; for a fixed fee, use a quantity of one.</p></li>
          <li><h3 className="font-semibold">Calculate the total and confirm payment terms</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">Multiply each quantity by its unit price and add the line totals. Account for any applicable discounts, taxes or charges under the rules that apply to you. Confirm the amount owed, the currency and the agreed way to pay.</p></li>
          <li><h3 className="font-semibold">Review, save and send the invoice</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">Check the recipient, amounts, dates and any required information. Save a copy for your records and send it to the customer through your agreed channel.</p></li>
        </ol>
      </section>

      <section className="surface-panel mt-6 p-6 sm:p-8">
        <h2 className="text-xl font-semibold">Invoice example</h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">Here is a fictional design services invoice in INR. The amounts are illustrative and assume no additional charges, discounts or taxes.</p>
        <dl className="mt-5 grid gap-4 rounded-lg border border-border bg-background p-4 text-sm sm:grid-cols-2">
          <div><dt className="text-muted-foreground">From</dt><dd className="mt-1 font-medium">Example Design Studio</dd></div>
          <div><dt className="text-muted-foreground">Bill to</dt><dd className="mt-1 font-medium">Example Customer</dd></div>
          <div><dt className="text-muted-foreground">Invoice number</dt><dd className="mt-1 font-medium">INV-001</dd></div>
          <div><dt className="text-muted-foreground">Currency</dt><dd className="mt-1 font-medium">INR (₹)</dd></div>
          <div><dt className="text-muted-foreground">Issue date</dt><dd className="mt-1 font-medium">1 December 2026</dd></div>
          <div><dt className="text-muted-foreground">Due date</dt><dd className="mt-1 font-medium">15 December 2026</dd></div>
        </dl>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Example invoice line items in Indian rupees</caption>
            <thead><tr className="border-b border-border"><th scope="col" className="p-2">Description</th><th scope="col" className="p-2 text-right">Qty</th><th scope="col" className="p-2 text-right">Rate</th><th scope="col" className="p-2 text-right">Amount</th></tr></thead>
            <tbody>
              <tr className="border-b border-border"><td className="p-2">Design work</td><td className="p-2 text-right">3</td><td className="p-2 text-right">₹800</td><td className="p-2 text-right">₹2,400</td></tr>
              <tr className="border-b border-border"><td className="p-2">Revisions</td><td className="p-2 text-right">2</td><td className="p-2 text-right">₹500</td><td className="p-2 text-right">₹1,000</td></tr>
            </tbody>
            <tfoot><tr className="font-semibold"><th scope="row" colSpan={3} className="p-2">Total due</th><td className="p-2 text-right">₹3,400</td></tr></tfoot>
          </table>
        </div>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">The total is ₹2,400 + ₹1,000 = ₹3,400. Before sending a real invoice, add the actual contact details, agreed payment instructions and any information required in your jurisdiction.</p>
      </section>

      <section className="surface-panel mt-6 p-6 sm:p-8">
        <h2 className="text-xl font-semibold">What should an invoice include?</h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">Use this checklist before creating or sending your invoice.</p>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
          <li>Sender name and contact details</li>
          <li>Customer name and relevant billing details</li>
          <li>Unique invoice number and issue date</li>
          <li>Clear descriptions, quantities and prices for each item</li>
          <li>Currency, total amount and any applicable adjustments</li>
          <li>Agreed due date and payment instructions</li>
          <li>Any additional information required by the customer or local rules</li>
        </ul>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">Invoice requirements vary by country, transaction and tax status. Welp’s one-time tool does not determine tax obligations or guarantee that a document meets statutory invoicing requirements.</p>
      </section>

      <article className="surface-panel mt-6 divide-y divide-border px-6 sm:px-8">
        <section className="py-7">
          <h2 className="text-xl font-semibold">How do I create an invoice for free without signing up?</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">Open Welp’s <Link href="/quick-invoice" className="underline underline-offset-4">free one-time invoice generator</Link>. Enter the sender and recipient names and email addresses, currency and line items. Add a due date and recipient billing address if needed, then preview your invoice. No account or email verification is needed to preview or save it as a PDF through your browser’s print dialog.</p>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">If you want Welp to email the invoice to your customer, verify your own sender email and confirm that sending is authorized. Email sending is rate limited. Keep your own copy, because guest invoices do not appear in an account history.</p>
          <Link href="/documentation/quick-invoice" className="mt-4 inline-block text-sm font-medium underline underline-offset-4">Read the one-time invoice instructions</Link>
        </section>
        <section className="py-7">
          <h2 className="text-xl font-semibold">Is an invoice the same as a receipt?</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">No. An invoice records a request for payment, while a receipt acknowledges payment received. An invoice alone does not prove that money was transferred.</p>
        </section>
        <section className="py-7">
          <h2 className="text-xl font-semibold">What if I need to invoice regularly?</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">A free Welp workspace lets you save customers, retain invoice history and record payments after you confirm receipt. See the <Link href="/documentation/invoices" className="underline underline-offset-4">workspace invoice guide</Link> for details. Welp is an <Link href="/open-source-invoice-generator" className="underline underline-offset-4">open-source invoice generator</Link>, not a payment processor.</p>
          <Button asChild className="mt-5"><Link href="/quick-invoice">Make your invoice <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
        </section>
      </article>
      <section className="surface-panel mt-6 p-6 sm:p-8"><h2 className="text-xl font-semibold">More invoice resources</h2><ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground"><li><Link href="/invoice-generator-for-freelancers" className="underline underline-offset-4">Free invoice generator for freelancers and small businesses</Link></li><li><Link href="/guides/how-to-save-an-invoice-as-pdf" className="underline underline-offset-4">How to create and save a PDF invoice for free</Link></li><li><Link href="/guides/how-to-send-an-invoice-by-email" className="underline underline-offset-4">How to send an invoice by email</Link></li><li><Link href="/invoice-template" className="underline underline-offset-4">Free blank invoice template</Link></li></ul></section>
    </main>
  );
}
