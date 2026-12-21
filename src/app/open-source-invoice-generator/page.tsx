import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Github } from "lucide-react";
import { Button } from "@/components/ui/button";

const title = "Free Open-Source Invoice Generator";
const description = "Create, download and email invoices with Welp, a free AGPL-3.0 open-source invoicing tool. Use the hosted service without an account or explore self-hosting.";
const repository = "https://github.com/Aryankpoor/welp";
const license = repository + "/blob/main/LICENSE";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/open-source-invoice-generator" },
  openGraph: { title: title + " | Welp", description, url: "/open-source-invoice-generator", siteName: "Welp", type: "website" },
  twitter: { card: "summary", title: title + " | Welp", description },
};

export default function OpenSourceInvoiceGenerator() {
  return (
    <main className="workspace-page max-w-5xl">
      <Link href="/" className="mb-5 inline-flex text-sm text-muted-foreground underline-offset-4 hover:underline">Back to Welp</Link>
      <header className="mb-8">
        <h1 className="page-title">Free open-source invoice generator</h1>
        <p className="page-description max-w-3xl">Welp is a free invoicing tool for anyone who needs to bill a customer. Create an invoice without signing up, or use a free workspace to manage customer records and track payments. Welp’s source code is available under the GNU Affero General Public License v3.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild><Link href="/quick-invoice">Create a free invoice <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
          <Button asChild variant="outline"><a href={repository}><Github className="mr-2 h-4 w-4" />View source code</a></Button>
        </div>
      </header>

      <section className="surface-panel p-6 sm:p-8" aria-labelledby="choose-heading">
        <h2 id="choose-heading" className="text-xl font-semibold">Choose the invoicing workflow that fits your needs</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <article className="rounded-lg border border-border bg-background p-5">
            <h3 className="font-semibold">One-time invoice without an account</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
              <li>Enter sender details, customer details and line items.</li>
              <li>Choose a currency and optional due date.</li>
              <li>Preview and save the invoice as a PDF using your browser’s print dialog.</li>
              <li>Verify your sender email before emailing the invoice to an authorized customer. Sending is rate limited.</li>
              <li>Guest invoices are not saved in account history.</li>
            </ul>
            <Link href="/quick-invoice" className="mt-4 inline-block text-sm font-medium underline underline-offset-4">Start a one-time invoice</Link>
          </article>
          <article className="rounded-lg border border-border bg-background p-5">
            <h3 className="font-semibold">Free invoicing workspace</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
              <li>Save customer details and reuse them in future invoices.</li>
              <li>Keep invoice history, download PDFs and send invoices by email.</li>
              <li>Record full or partial payments after confirming receipt independently.</li>
              <li>Include manual UPI instructions for eligible India-based INR invoices.</li>
              <li>Manage invoice logos and account data.</li>
            </ul>
            <Link href="/sign-up" className="mt-4 inline-block text-sm font-medium underline underline-offset-4">Create a free workspace</Link>
          </article>
        </div>
        <p className="mt-5 text-sm leading-6 text-muted-foreground">Welp is not a payment processor and does not verify that your customers have paid. Guest mode does not include saved customers, saved payment details, UPI, a payment page or payment tracking.</p>
      </section>

      <article className="surface-panel mt-6 divide-y divide-border px-6 sm:px-8">
        <section className="py-7">
          <h2 className="text-xl font-semibold">What makes Welp open source?</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">Welp publishes its source code on GitHub under the <a href={license} className="underline underline-offset-4">GNU AGPL-3.0-only license</a>. You may study, use, modify, self-host and redistribute the software according to the license, including for commercial purposes. If you modify it and provide network access to users, section 13 requires you to offer those users the corresponding source code under the license.</p>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">The software license is separate from rights to use Welp’s name or logo as a trademark. Independent deployments are not necessarily affiliated with the official service at welp.co.in. Third-party software and assets retain their respective license terms.</p>
        </section>
        <section className="py-7">
          <h2 className="text-xl font-semibold">Hosted invoice generator or self-hosting?</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">The hosted version at welp.co.in is free to use and does not require you to set up any infrastructure. Self-hosting is an option for developers who want to operate their own instance and manage its configuration.</p>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">Welp uses Next.js and TypeScript, PostgreSQL through Neon, Better Auth for authentication, Resend for email and Cloudflare R2 for private files. For self-hosting, follow the repository’s setup instructions, configure your own environment variables and database, and review the privacy and security responsibilities of running an invoicing service. Hosting and third-party services may have their own costs or limits.</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <a href={repository + "#local-development"} className="underline underline-offset-4">Local development instructions</a>
            <Link href="/documentation/developer" className="underline underline-offset-4">Developer reference</Link>
          </div>
        </section>
        <section className="py-7">
          <h2 className="text-xl font-semibold">Contribute to Welp</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">Community contributions are welcome. Review the repository, report reproducible bugs or propose improvements through issues and pull requests. Do not include real customer information, invoice records, payment proofs or credentials in public issues.</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <a href={repository + "/issues"} className="underline underline-offset-4">Report an issue</a>
            <a href={repository + "#contributing"} className="underline underline-offset-4">Contribution guidance</a>
          </div>
        </section>
        <section className="py-7">
          <h2 className="text-xl font-semibold">Privacy and invoice records</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">Guest invoice fields are processed for rendering or sending and are not stored in Welp’s account history. Email delivery providers may process and retain message data under their own terms. Account holders can review saved records, export their data and manage retention settings.</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <Link href="/legal/privacy" className="underline underline-offset-4">Privacy notice</Link>
            <Link href="/documentation/quick-invoice" className="underline underline-offset-4">Guest invoice guide</Link>
            <Link href="/documentation/privacy" className="underline underline-offset-4">Account privacy guide</Link>
          </div>
        </section>
      </article>
    </main>
  );
}
