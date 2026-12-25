import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, BookOpen } from "lucide-react"

export const metadata: Metadata = {
  title: "Documentation and Invoicing Guides",
  description: "Learn how to create and send invoices with Welp, use guest invoicing, manage customers and payments, and explore privacy controls and developer setup.",
  alternates: { canonical: "/documentation" },
  openGraph: { title: "Documentation and Invoicing Guides | Welp", description: "Learn how to use Welp's invoice generator and workspace, including guest invoicing and developer setup.", url: "/documentation", siteName: "Welp", type: "website" },
};

const pages = [
  ["getting-started", "Getting started", "The workspace, navigation, and the first-time walkthrough."],
  ["customers", "Customers", "Add, reuse, and manage the people or organizations you bill."],
  ["invoices", "Creating and sending invoices", "Build line items, review the invoice, download it, or email it."],
  ["quick-invoice", "One-time invoices without an account", "Create a single invoice, download a PDF, or email it without a workspace."],
  ["email", "Emails from Welp", "Learn which addresses send invoices, account notices, and the optional newsletter."],
  ["payments", "Payment options and UPI", "Set payment details, country eligibility, and manual UPI instructions."],
  ["proof-and-status", "Payment proof and invoice status", "Customer uploads, creator verification, full and partial payment recording."],
  ["logo-and-settings", "Logo and account settings", "Customize invoice branding and manage profile preferences."],
  ["privacy", "Privacy, export, and account deletion", "Retention controls, data export, and account deletion behavior."],
  ["developer", "Developer reference", "Technologies, core code locations, and deployment configuration."],
]

export default function DocumentationIndex() {
  return <main className="workspace-page"><header className="mb-8"><p className="page-eyebrow">Help and guides</p><h1 className="page-title">Welp documentation</h1><p className="page-description">Short, focused guides for using Welp, plus a developer reference for how the app is put together.</p></header><section className="grid gap-3 sm:grid-cols-2">{pages.map(([slug, title, description], index) => <Link href={`/documentation/${slug}`} key={slug} className={`surface-panel guide-card guide-tone-${index % 4} group p-5 transition`}><div className="flex items-start justify-between gap-4"><span className="guide-icon flex h-10 w-10 items-center justify-center border"><BookOpen className="h-4 w-4" /></span><ArrowRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-1" /></div><h2 className="mt-4 font-semibold">{title}</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p></Link>)}</section><p className="mt-6 text-sm text-muted-foreground">New to invoicing? <Link href="/guides/how-to-create-an-invoice" className="underline underline-offset-4">Learn how to create an invoice with an example and checklist</Link>.</p><section className="surface-panel mt-6 p-5"><h2 className="font-semibold">Practical invoice resources</h2><ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground"><li><Link href="/invoice-generator-for-freelancers" className="underline underline-offset-4">Free invoice generator for freelancers and small businesses</Link></li><li><Link href="/guides/how-to-save-an-invoice-as-pdf" className="underline underline-offset-4">How to create and save a PDF invoice for free</Link></li><li><Link href="/guides/how-to-send-an-invoice-by-email" className="underline underline-offset-4">How to send an invoice by email</Link></li><li><Link href="/invoice-template" className="underline underline-offset-4">Free blank invoice template</Link></li></ul></section><p className="mt-3 text-sm text-muted-foreground">Interested in how Welp is built? <Link href="/open-source-invoice-generator" className="underline underline-offset-4">Explore the open-source invoice generator</Link>.</p></main>
}
