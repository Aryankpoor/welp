import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"

const guides: Record<string, { title: string; intro: string; sections: { heading: string; paragraphs?: string[]; bullets?: string[] }[] }> = {
  "getting-started": { title: "Getting started", intro: "Welp is a workspace for keeping customer details and invoices together. Start with the account setup, then follow the same short loop whenever you bill someone.", sections: [
    { heading: "Your workspace", paragraphs: ["The left sidebar groups the main workspace, settings, help and guides, and policies. Create invoice starts a new invoice; Invoices lists saved invoices; Customers stores reusable billing details.", "The first-time walkthrough opens for a new account. It can be skipped and replayed at any time from Help Center or the First-time guide link."] },
    { heading: "A typical billing flow", paragraphs: ["Add a customer, create an invoice with one or more line items, review the generated document, then download or email it. When payment arrives, verify it in your own account and record the received amount on the invoice."] },
    { heading: "Before you begin", bullets: ["Add payment information under Settings → Payment options.", "Set an optional due date while creating an invoice.", "For India-specific UPI instructions, select India as your nationality and add a valid UPI ID."] },
  ] },
  customers: { title: "Customers", intro: "Customer records save billing details so you can create invoices without re-entering the same information.", sections: [
    { heading: "Add a customer", paragraphs: ["Open Customers from the sidebar and add the customer's name, email, and billing address. Use an address and email that are appropriate to include on invoices."] },
    { heading: "Reuse and maintain records", paragraphs: ["Choose a saved customer during invoice creation. Review the recipient details before sending. Update or remove a record from the Customers page when it is no longer needed."] },
    { heading: "Customer data", paragraphs: ["Customer data is associated with your workspace and is included in account exports. Removing your account removes its active customer records; consult the Privacy Notice and Data Retention policy for provider backup and recipient-copy details."] },
  ] },
  invoices: { title: "Creating and sending invoices", intro: "An invoice in Welp is a saved record with a customer, line items, a currency snapshot, and an optional due date.", sections: [
    { heading: "Create an invoice", bullets: ["Choose a customer and enter a concise invoice title.", "Add each item with a description, unit cost, and quantity. The line amount and invoice total update as you work.", "Choose an optional due date. The due date helps you track timing; it does not block payment.", "Create the invoice, then open it from invoice history to review the formatted document."] },
    { heading: "Review and deliver", paragraphs: ["Use View to review an invoice. Download creates a printable copy. Send invoice emails the customer a formatted invoice with payment follow-up instructions where available. Welp records when an invoice is sent or downloaded."] },
    { heading: "Currency and logo", paragraphs: ["The invoice stores the currency selected when it was created, so later settings changes do not rewrite old totals. A saved custom logo appears in the invoice header. Verify the recipient, currency, payment details, and total before sending."] },
  ] },
  "quick-invoice": { title: "One-time invoices without an account", intro: "The guest invoice tool lets you prepare one invoice without creating a Welp account or saving a customer record.", sections: [
    { heading: "Create and download", bullets: ["Select the no-sign-up invoice option on the homepage.", "Enter your name and source email, the customer name and email, a title, currency, and line items.", "Preview the invoice and choose Download PDF, then save a PDF using the browser’s print dialog. Email verification is not required to preview or download, and guest invoices are not added to account history."] },
    { heading: "Email the invoice", paragraphs: ["Verify your source email using the code sent to that address. Preview the invoice, select the authorization checkbox and send the invoice to the customer email you entered. The email shows your name and verified source email, and replies go to that address. Guest emails have no saved customer relationship, payment proof page, UPI instructions, stored bank details, or invoice history."] },
    { heading: "Data and limits", paragraphs: ["Welp does not store guest invoice fields in its application database or account history. The details are processed temporarily to render the document and to deliver the email. Resend and infrastructure providers may process message data or operational logs under their own terms. Welp keeps short-lived one-way rate-limit identifiers to help reduce spam. Sending is limited per network address, and the sender email must be verified. Do not send unsolicited invoices."] },
  ] },
  email: { title: "Emails from Welp", intro: "Welp separates invoice delivery, account notices, and optional product updates. During the sender rollout, invoices and account notices may still come from our previous verified Welp sender.", sections: [
    { heading: "Invoices and account notices", bullets: ["invoices@notify.welp.co.in sends invoice emails requested by an invoice creator. Contact the creator with billing or payment questions.", "accounts@notify.welp.co.in sends verification codes, account changes, retention notices, and account deletion confirmations."] },
    { heading: "This Month on Welp", paragraphs: ["updates@news.welp.co.in sends our monthly newsletter about new features and product changes. You can opt in at signup, change your choice in Help Center, or unsubscribe from an issue."] },
    { heading: "Contact addresses", bullets: ["support@welp.co.in is for product questions and support. Use the Help Center for the current support contact during the mail rollout.", "privacy@welp.co.in handles data and privacy requests. The Privacy Notice lists the current contact.", "security@welp.co.in is for suspected security issues. Use the Help Center to reach Welp while the mailbox is being set up."] },
  ] },
  payments: { title: "Payment options and UPI", intro: "Welp records invoice details and customer reports, but does not receive, settle, or independently verify payments.", sections: [
    { heading: "Payment information", paragraphs: ["Under Settings → Payment options, set the account name, the payment information to display, currency, and optional invoice logo. Only provide details you intend to share with invoice recipients."] },
    { heading: "UPI eligibility", paragraphs: ["UPI controls are shown only when your saved nationality is India. Set a UPI ID in payment options and use INR to enable UPI on an invoice. You can choose whether your UPI ID is printed on invoice documents; the email keeps it off and the customer payment page shows it with the QR."] },
    { heading: "Customer payment page", paragraphs: ["An invoice email includes a secure follow-up link. For eligible UPI invoices, the page shows the UPI payment link and QR. For other invoices, the customer can still submit payment proof. The link expiry is informational; a late payment is between the parties and should be independently checked."] },
  ] },
  "proof-and-status": { title: "Payment proof and invoice status", intro: "Customer statements and uploaded files are review aids. Only the invoice creator can record payment in Welp, after checking their own payment account.", sections: [
    { heading: "Review customer submissions", paragraphs: ["Customers can upload multiple proof files before reporting that they completed payment. Open the invoice in your workspace to view or download submissions. Welp's optional AI proof review is archived and unavailable; inspect the file manually."] },
    { heading: "Record payment", bullets: ["Choose Mark as paid to open the payment dialog.", "Paid in full records the full invoice total.", "Record partial payment accepts a positive decimal amount lower than the invoice total. Enter the total received so far.", "Use Mark as unpaid if a transfer is reversed or the earlier payment entry needs to be withdrawn."] },
    { heading: "History labels", paragraphs: ["Invoice history displays the invoice currency and a status label. Partial invoices show the amount received out of the original total. Past-due invoices remain in history; no invoice is removed merely because its status changes."] },
    { heading: "Important", paragraphs: ["Customer-reported payment, a link click, or an uploaded screenshot does not prove that funds settled. Confirm the transfer in your own bank or UPI account before recording it as paid or partially paid."] },
  ] },
  "logo-and-settings": { title: "Logo and account settings", intro: "Settings are split into Profile and Payment options so identity and billing preferences are easy to find.", sections: [
    { heading: "Profile", paragraphs: ["Profile contains your display name, nationality, email change flow, privacy controls, data export, and account deletion. Email changes use verification codes."] },
    { heading: "Payment options", paragraphs: ["Payment options contains the account name and payment instructions used on invoices, currency for new invoices, India-only UPI settings, and custom invoice logo controls."] },
    { heading: "Custom invoice logo", paragraphs: ["Upload a PNG, JPEG, WebP, GIF, or ICO image up to 3 MB. Welp stores it in private R2 storage and uses it in invoice headers. Remove it at any time to return new invoices to the standard Welp header. Avoid transparent low-contrast artwork that will be hard to see on white invoices."] },
  ] },
  privacy: { title: "Privacy, export, and account deletion", intro: "Use the privacy controls in Profile settings to understand and manage your account data.", sections: [
    { heading: "Payment proof retention", paragraphs: ["Choose the automatic retention period for uploaded payment proof files. The default is one year; the available range is 3 to 1,825 days or no automatic expiry. Check your own recordkeeping obligations before choosing a shorter period."] },
    { heading: "Download your data", paragraphs: ["Download all my data prepares a ZIP with a readable PDF summary, structured records, and available proof files. The settings page displays an estimated preparation time; actual time depends on data size and connection speed."] },
    { heading: "Delete your account", paragraphs: ["The deletion confirmation explains the active data removed and copies that may remain with providers, in backups, in logs, or with invoice recipients. Welp does not currently operate a separate restricted legal archive. Read the Privacy Notice and Data Retention policy before confirming; export first if you need a copy."] },
  ] },
  developer: { title: "Developer reference", intro: "Welp is a Next.js application with server-side routes for authentication, database access, invoice delivery, and private file storage.", sections: [
    { heading: "Technology map", bullets: ["Next.js 14 App Router and React with TypeScript power the pages, server components, and API routes.", "Tailwind CSS, Radix UI primitives, and Lucide icons provide the interface components and styling.", "Better Auth handles email/password authentication and email OTP verification.", "Neon hosts PostgreSQL. Drizzle ORM schema and data access live in src/app/db/schema.ts and src/app/db/actions.ts; SQL change notes are in src/app/db/migrations.", "Cloudflare R2 stores private payment proof and invoice-logo objects. R2 client setup is in src/lib/r2.ts.", "Resend delivers OTPs, invoice messages, and Help Center contact form messages. Email templates are in src/app/emails.", "The guest invoice pages and API are in src/app/quick-invoice and src/app/api/guest-invoices. Invoice data is not written to Neon; the existing HMAC request limiter stores short-lived anti-abuse bucket identifiers.", "Vercel hosts the production Next.js app; environment variable names and setup notes are listed in README.md and .env.example."] },
    { heading: "Main feature locations", bullets: ["Saved invoice creation and list APIs: src/app/api/invoices and src/app/dashboard.", "Guest invoice rendering and email delivery: src/app/quick-invoice/page.tsx and src/app/api/guest-invoices.", "Invoice status and payment proof review: src/app/invoices/[id] and src/app/api/invoices/[id].", "Public customer payment flow: src/app/pay/[token] and src/app/api/public/pay/[token].", "Settings and account controls: src/app/settings/SettingsContent.tsx and src/app/api/privacy.", "Help Center and user guides: src/app/help, src/app/documentation, and src/app/components/GuideWalkthrough.tsx."] },
    { heading: "Operational notes", paragraphs: ["Never commit production secrets. Configure Better Auth, Neon, Resend, and R2 environment variables in the host dashboard. Google OAuth redirect URLs are http://localhost:3000/api/auth/callback/google, https://welp.co.in/api/auth/callback/google, and https://welp-invoice.netlify.app/api/auth/callback/google for the origins you use. Guest email verification and invoice delivery require RESEND_API_KEY and RESEND_FROM_EMAIL. Apply additive schema changes before deploying code that depends on them; this feature reuses the existing rate-limit table and requires no schema migration."] },
  ] },
  walkthrough: { title: "First-time walkthrough", intro: "The walkthrough introduces the workspace, lets you preview a sample invoice without saving it, and explains the actual invoice and payment flow.", sections: [
    { heading: "Start or replay", paragraphs: ["Select Replay walkthrough in Help Center to open the guide again. The example invoice stays in the browser and is not stored or sent."] },
    { heading: "Use the real workflow", bullets: ["Add the customer under Customers.", "Create an invoice with line items and an optional due date.", "Review, download, or email the invoice.", "Check incoming funds independently and record a full or partial amount on the invoice."] },
  ] },
}

export function generateStaticParams() { return Object.keys(guides).map((slug) => ({ slug })) }

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const guide = guides[params.slug]
  if (!guide) notFound()
  const title = guide.title
  const description = guide.intro
  const canonical = "/documentation/" + params.slug
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title: title + " | Welp", description, url: canonical, siteName: "Welp", type: "website" },
  }
}

export default function DocumentationPage({ params }: { params: { slug: string } }) {
  const guide = guides[params.slug]
  if (!guide) notFound()
  return <main className="workspace-page"><Link href="/documentation" className="mb-5 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />All documentation</Link><header className="mb-8"><p className="page-eyebrow">Welp documentation</p><h1 className="page-title">{guide.title}</h1><p className="page-description">{guide.intro}</p></header><article className="surface-panel divide-y px-6 sm:px-8">{guide.sections.map((section) => <section key={section.heading} className="py-6 first:pt-7 last:pb-7"><h2 className="text-lg font-semibold">{section.heading}</h2>{section.paragraphs?.map((paragraph) => <p key={paragraph} className="mt-3 text-sm leading-7 text-muted-foreground">{paragraph}</p>)}{section.bullets && <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-muted-foreground">{section.bullets.map((item) => <li key={item}>{item}</li>)}</ul>}</section>)}</article><div className="mt-6 flex flex-wrap gap-4 text-sm">{params.slug === "quick-invoice" && <Link href="/quick-invoice" className="underline underline-offset-4">Create a free one-time invoice</Link>}{params.slug === "developer" && <Link href="/open-source-invoice-generator" className="underline underline-offset-4">Open-source licensing and self-hosting</Link>}<Link href="/help" className="underline underline-offset-4">Visit Help Center</Link><Link href="/documentation/walkthrough" className="underline underline-offset-4">Open walkthrough guide</Link></div></main>
}
