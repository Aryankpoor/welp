import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const title = "Free PDF Invoice Generator – How to Save an Invoice as PDF";
const description = "Use Welp’s free invoice generator to preview an invoice and save it as a PDF without signing up. Get browser print instructions and a PDF quality checklist.";
const path = "/guides/how-to-save-an-invoice-as-pdf";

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
        <h1 className="page-title">How to create and save a PDF invoice for free</h1>
        <p className="page-description max-w-3xl">A PDF invoice keeps your billing document in a portable format that a customer can open or print. Welp lets you prepare a one-time invoice and save it as a PDF using your browser’s print dialog, without creating an account or verifying your sender email.</p>
        <Button asChild className="mt-6"><Link href="/quick-invoice">Create a PDF invoice <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
      </header>

      <section className="surface-panel p-6 sm:p-8">
        <h2 className="text-xl font-semibold">Save an invoice as PDF in Welp</h2>
        <ol className="mt-5 list-decimal space-y-4 pl-5 text-sm leading-6 text-muted-foreground"><li><strong className="text-foreground">Enter your invoice details.</strong> Add the sender and customer names and emails, invoice title, currency and line items. Add the due date and customer billing address if needed.</li><li><strong className="text-foreground">Preview the invoice.</strong> Check the generated invoice number, all line items and the total. A reminder to verify your sender email only affects sending, not downloading.</li><li><strong className="text-foreground">Choose Download PDF.</strong> Welp opens the browser print dialog for the formatted invoice.</li><li><strong className="text-foreground">Select a PDF destination.</strong> On desktop browsers, look for Save as PDF or an available PDF printer. On mobile, use the browser or operating system’s print-to-PDF option if available.</li><li><strong className="text-foreground">Save and open the file.</strong> Choose a recognizable filename, then open the PDF to confirm the entire invoice is present and legible.</li></ol>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">Print dialog controls and file destinations vary by device. Welp uses browser printing rather than a separate server-side PDF download service.</p>
      </section>
      <section className="surface-panel mt-6 p-6 sm:p-8">
        <h2 className="text-xl font-semibold">PDF preview checklist</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground"><li>Verify the recipient, invoice identifier, dates, currency and total.</li><li>Check that long billing addresses and line-item descriptions are not clipped.</li><li>Review every page for unexpected blank pages or missing rows.</li><li>If needed, adjust paper size, scale or margins in the print dialog. Turn browser headers and footers off if they add unwanted URLs or page titles.</li><li>Save the PDF with the invoice number, such as Invoice-G-12345678.pdf, and retain it securely.</li></ul>
      </section>
      <section className="surface-panel mt-6 p-6 sm:p-8">
        <h2 className="text-xl font-semibold">What if the PDF does not save?</h2>
        <div className="mt-4 space-y-4 text-sm leading-6 text-muted-foreground"><div><h3 className="font-semibold text-foreground">The print dialog does not offer PDF</h3><p>Try a desktop browser with a PDF print destination, or check your device’s print and sharing options.</p></div><div><h3 className="font-semibold text-foreground">The invoice does not preview</h3><p>Check that required names, emails and title are filled, and each item has a positive price and a positive whole-number quantity.</p></div><div><h3 className="font-semibold text-foreground">I need to retrieve an old guest invoice</h3><p>Guest invoices are not saved in account history. Keep the exported file yourself, or use a workspace for future invoices you need to retain in Welp.</p></div></div>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">To send the saved document independently, attach it to an email. For direct delivery from Welp, see <Link href="/guides/how-to-send-an-invoice-by-email" className="underline underline-offset-4">how to email an invoice</Link>.</p>
      </section>
      <section className="surface-panel mt-6 p-6 sm:p-8">
        <h2 className="text-xl font-semibold">Related invoice resources</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground"><li><Link href="/guides/how-to-create-an-invoice" className="underline underline-offset-4">How to create an invoice</Link></li><li><Link href="/invoice-generator-for-freelancers" className="underline underline-offset-4">Free invoice generator for freelancers and small businesses</Link></li><li><Link href="/guides/how-to-send-an-invoice-by-email" className="underline underline-offset-4">How to send an invoice by email</Link></li><li><Link href="/invoice-template" className="underline underline-offset-4">Free blank invoice template</Link></li></ul>
      </section>
    </main>
  );
}
