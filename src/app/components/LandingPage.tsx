"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { Analytics } from "@vercel/analytics/react";
import { ArrowRight, ArrowUpRight, Check, CircleDollarSign, FileText, Mail, ShieldCheck, Sparkles, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: FileText,
    title: "Make invoices without the busywork",
    description: "Add a client, list the work, and see the total update as you build. Your invoice history stays in one tidy place.",
    tint: "bg-secondary text-foreground",
  },
  {
    icon: UsersRound,
    title: "Keep customer details close",
    description: "Save names, billing addresses, and email addresses once, then pick a customer whenever you create an invoice.",
    tint: "bg-secondary text-foreground",
  },
  {
    icon: Mail,
    title: "Send invoices right from Welp",
    description: "Preview your invoice, download a copy, or send it to your customer from the invoice screen.",
    tint: "bg-secondary text-foreground",
  },
];

export default function LandingPage() {
  const { data: session, isPending } = authClient.useSession();
  const workspaceHref = session ? "/home" : "/sign-up";

  return (
    <main>
      <section className="hero-wash overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-14 sm:px-8 sm:pt-20 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10 lg:pb-28 lg:pt-24">
          <div className="max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              A calmer way to invoice
            </div>
            <h1 className="text-balance text-5xl font-semibold leading-[1.06] tracking-[-0.055em] text-foreground sm:text-6xl lg:text-[4.5rem]">
              Free <span className="text-primary">invoice generator</span> for everyone.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
              Create professional invoices, save them as PDFs and email your customers without creating an account. Need saved customers and payment tracking? Create your free invoicing workspace.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild size="lg" className="h-12 rounded-lg px-6 text-sm">
                <Link href={workspaceHref}>{isPending ? "Loading workspace…" : session ? "Go to your workspace" : "Create your workspace"} <ArrowRight className="ml-1 h-4 w-4" /></Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 rounded-lg border-border bg-transparent px-6 text-sm">
                <Link href="/quick-invoice">Create an invoice — no sign-up <ArrowRight className="ml-1 h-4 w-4" /></Link>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-accent" />Free and open source</span>
              <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-accent" />Your data, your workspace</span>
            </div>
            <p className="mt-4 max-w-xl text-xs leading-5 text-muted-foreground">Verify your sender email before sending. Guest invoices are not saved in Welp history and do not include saved customers, payment details, UPI or a payment page.</p>
          </div>

          <div className="relative mx-auto w-full max-w-[590px]">
            <div className="relative rounded-xl border border-border bg-card/90 p-2 shadow-[0_30px_90px_rgba(0,0,0,0.35)] sm:p-3">
              <div className="overflow-hidden rounded-lg border border-border bg-background">
                <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-7">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-foreground"><FileText className="h-4 w-4" /></span>
                    <div><p className="text-sm font-semibold text-foreground">Invoice preview</p><p className="text-xs text-muted-foreground">A clear picture of the work</p></div>
                  </div>
                  <span className="rounded-md border border-border px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-muted-foreground">DRAFT</span>
                </div>
                <div className="px-5 py-6 sm:px-8 sm:py-8">
                  <div className="flex items-start justify-between gap-4">
                    <div><p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Invoice</p><p className="mt-1 text-2xl font-semibold tracking-tight text-foreground">#W-1048</p></div>
                    <div className="text-right"><p className="text-xs text-muted-foreground">Billed to</p><p className="mt-1 text-sm font-semibold text-foreground">Northstar Studio</p><p className="text-xs text-muted-foreground">hello@northstar.example</p></div>
                  </div>
                  <div className="mt-8 overflow-hidden rounded-lg border border-border">
                    <div className="grid grid-cols-[1fr_auto] bg-muted px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground"><span>Description</span><span>Amount</span></div>
                    <div className="divide-y divide-border px-4">
                      <div className="grid grid-cols-[1fr_auto] items-center py-3.5"><div><p className="text-sm font-medium text-foreground">Brand identity design</p><p className="mt-0.5 text-xs text-muted-foreground">Concept, refinement, and delivery</p></div><span className="text-sm font-semibold text-foreground">$1,200</span></div>
                      <div className="grid grid-cols-[1fr_auto] items-center py-3.5"><div><p className="text-sm font-medium text-foreground">Website illustrations</p><p className="mt-0.5 text-xs text-muted-foreground">4 custom illustrations</p></div><span className="text-sm font-semibold text-foreground">$480</span></div>
                    </div>
                    <div className="flex items-center justify-between border-t border-border bg-card px-4 py-4"><span className="text-sm font-medium text-muted-foreground">Total due</span><span className="text-xl font-semibold tracking-tight text-foreground">$1,680.00</span></div>
                  </div>
                  <div className="mt-5 flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3.5">
                    <div className="flex items-center gap-2.5"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-accent"><ShieldCheck className="h-4 w-4" /></span><span className="text-xs font-medium text-foreground">Ready for a final look</span></div>
                    <span className="text-xs font-semibold text-foreground">Preview <ArrowUpRight className="ml-1 inline h-3.5 w-3.5" /></span>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-5 left-2 flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 shadow-lg sm:-left-7">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-accent"><CircleDollarSign className="h-5 w-5" /></span>
                <div><p className="text-xs font-semibold text-foreground">Everything in one place</p><p className="text-[11px] text-muted-foreground">Customers · invoices · details</p></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <p className="page-eyebrow">A little less admin</p>
          <h2 className="text-balance text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">The essentials for a smoother invoice day.</h2>
          <p className="mt-4 text-base leading-7 text-muted-foreground">Welp keeps the everyday parts of billing together, so you can spend more time on the work itself.</p>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {features.map(({ icon: Icon, title, description, tint }) => (
            <article key={title} className="rounded-xl border border-border bg-card p-6 transition duration-200 hover:-translate-y-1 hover:border-foreground/25 sm:p-7">
              <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tint}`}><Icon className="h-5 w-5" /></span>
              <h3 className="mt-6 text-lg font-semibold tracking-tight text-foreground">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24 border-y border-border bg-card/40">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:py-24">
          <div>
            <p className="page-eyebrow">Simple by design</p>
            <h2 className="text-balance text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">From details to done in a few clear steps.</h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground">Set up your workspace once for saved customers and invoice history, or use the one-time invoice tool when you only need to send a single invoice. New to invoicing? Learn <Link href="/guides/how-to-create-an-invoice" className="font-medium underline underline-offset-4">how to create an invoice</Link>, or explore our <Link href="/documentation" className="font-medium underline underline-offset-4">invoice guides and templates</Link>.</p>
            <Button asChild className="mt-7 rounded-full px-5"><Link href={workspaceHref}>{session ? "Go to your workspace" : "Create your workspace"} <ArrowRight className="h-4 w-4" /></Link></Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["01", "Choose your path", "Use a workspace for saved records, or create one invoice without an account."],
              ["02", "Add the details", "Enter your customer and the work you are billing for."],
              ["03", "Preview and send", "Save a PDF or email your customer after verifying your sender address."],
            ].map(([number, title, text]) => (
              <div key={number} className="rounded-xl border border-border bg-card p-5 sm:p-6">
                <span className="text-xs font-bold tracking-[0.14em] text-primary">{number}</span>
                <h3 className="mt-5 text-base font-semibold text-foreground">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-16 sm:px-8 lg:py-20">
        <div className="flex flex-col gap-6 rounded-xl border border-border bg-card px-7 py-9 text-foreground sm:px-10 sm:py-11 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Open source, thoughtfully made</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">An open-source invoice generator, built for everyone.</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">Welp is free to use and its source code is licensed under the GNU AGPL v3. <Link href="/open-source-invoice-generator" className="underline underline-offset-4">Learn about Welp’s open-source invoice generator</Link>, including licensing, self-hosting and contributions.</p>
          </div>
          <Button asChild variant="secondary" className="w-fit shrink-0 rounded-lg px-5">
            <a href="https://github.com/Aryankpoor/welp" target="_blank" rel="noreferrer">Explore the project <ArrowUpRight className="h-4 w-4" /></a>
          </Button>
        </div>
      </section>

      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-7 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p><span className="font-semibold text-foreground">welp.</span> A calmer way to invoice.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a href="/legal/terms" className="transition hover:text-foreground">Terms</a>
            <a href="/legal/privacy" className="transition hover:text-foreground">Privacy</a>
            <a href="/legal/data-retention" className="transition hover:text-foreground">Data retention</a>
            <a href="https://github.com/Aryankpoor/welp" target="_blank" rel="noreferrer" className="transition hover:text-foreground">GitHub</a>
            <a href="https://github.com/Aryankpoor/welp/blob/main/LICENSE" target="_blank" rel="noreferrer" className="transition hover:text-foreground">AGPL-3.0 license</a>
          </div>
        </div>
        <Analytics />
      </footer>
    </main>
  );
}
