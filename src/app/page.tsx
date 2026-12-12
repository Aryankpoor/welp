import Link from "next/link";
import { Analytics } from "@vercel/analytics/react";
import { ArrowRight, ArrowUpRight, Check, CircleDollarSign, FileText, Mail, ShieldCheck, Sparkles, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: FileText,
    title: "Make invoices without the busywork",
    description: "Add a client, list the work, and see the total update as you build. Your invoice history stays in one tidy place.",
    tint: "bg-[#eeeaff] text-[#5f51cf]",
  },
  {
    icon: UsersRound,
    title: "Keep customer details close",
    description: "Save names, billing addresses, and email addresses once, then pick a customer whenever you create an invoice.",
    tint: "bg-[#e7f3ee] text-[#398566]",
  },
  {
    icon: Mail,
    title: "Send invoices right from Welp",
    description: "Preview your invoice, download a copy, or send it to your customer from the invoice screen.",
    tint: "bg-[#fff0e6] text-[#bb683a]",
  },
];

export default function LandingPage() {
  return (
    <main>
      <section className="hero-wash overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-14 sm:px-8 sm:pt-20 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10 lg:pb-28 lg:pt-24">
          <div className="max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/75 px-3.5 py-2 text-xs font-semibold text-foreground shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              A calmer way to invoice
            </div>
            <h1 className="text-balance text-5xl font-semibold leading-[1.06] tracking-[-0.055em] text-foreground sm:text-6xl lg:text-[4.5rem]">
              Your work deserves a <span className="text-primary">better way</span> to get paid.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
              Create polished invoices, keep customer details organized, and send everything from one simple workspace.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild size="lg" className="h-12 rounded-full px-6 text-sm shadow-[0_8px_20px_rgba(95,81,207,0.2)]">
                <Link href="/sign-up">Create your workspace <ArrowRight className="ml-1 h-4 w-4" /></Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 rounded-full border-border bg-white/65 px-6 text-sm">
                <a href="#features">See what you can do</a>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-[#448d6b]" />Free and open source</span>
              <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-[#448d6b]" />Your data, your workspace</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[590px]">
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#e7e1ff] blur-2xl" />
            <div className="absolute -bottom-8 -left-8 h-36 w-36 rounded-full bg-[#ffe3cc] blur-2xl" />
            <div className="relative rounded-[1.8rem] border border-white/80 bg-white/60 p-3 shadow-[0_30px_90px_rgba(50,43,95,0.13)] backdrop-blur sm:p-5">
              <div className="overflow-hidden rounded-[1.25rem] border border-[#eeedf1] bg-white">
                <div className="flex items-center justify-between border-b border-[#f0eff2] px-5 py-4 sm:px-7">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eeeaff] text-primary"><FileText className="h-4 w-4" /></span>
                    <div><p className="text-sm font-semibold text-foreground">Invoice preview</p><p className="text-xs text-muted-foreground">A clear picture of the work</p></div>
                  </div>
                  <span className="rounded-full bg-[#f5f2ff] px-3 py-1 text-[11px] font-semibold text-[#5f51cf]">DRAFT</span>
                </div>
                <div className="px-5 py-6 sm:px-8 sm:py-8">
                  <div className="flex items-start justify-between gap-4">
                    <div><p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Invoice</p><p className="mt-1 text-2xl font-semibold tracking-tight text-foreground">#W-1048</p></div>
                    <div className="text-right"><p className="text-xs text-muted-foreground">Billed to</p><p className="mt-1 text-sm font-semibold text-foreground">Northstar Studio</p><p className="text-xs text-muted-foreground">hello@northstar.example</p></div>
                  </div>
                  <div className="mt-8 overflow-hidden rounded-xl border border-[#eeeef1]">
                    <div className="grid grid-cols-[1fr_auto] bg-[#faf9f7] px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground"><span>Description</span><span>Amount</span></div>
                    <div className="divide-y divide-[#f0eff2] px-4">
                      <div className="grid grid-cols-[1fr_auto] items-center py-3.5"><div><p className="text-sm font-medium text-foreground">Brand identity design</p><p className="mt-0.5 text-xs text-muted-foreground">Concept, refinement, and delivery</p></div><span className="text-sm font-semibold text-foreground">$1,200</span></div>
                      <div className="grid grid-cols-[1fr_auto] items-center py-3.5"><div><p className="text-sm font-medium text-foreground">Website illustrations</p><p className="mt-0.5 text-xs text-muted-foreground">4 custom illustrations</p></div><span className="text-sm font-semibold text-foreground">$480</span></div>
                    </div>
                    <div className="flex items-center justify-between border-t border-[#eeeef1] bg-[#fbfaf9] px-4 py-4"><span className="text-sm font-medium text-muted-foreground">Total due</span><span className="text-xl font-semibold tracking-tight text-foreground">$1,680.00</span></div>
                  </div>
                  <div className="mt-5 flex items-center justify-between rounded-xl bg-[#f7f5ff] px-4 py-3.5">
                    <div className="flex items-center gap-2.5"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-primary"><ShieldCheck className="h-4 w-4" /></span><span className="text-xs font-medium text-foreground">Ready for a final look</span></div>
                    <span className="text-xs font-semibold text-primary">Preview <ArrowUpRight className="ml-1 inline h-3.5 w-3.5" /></span>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-5 left-2 flex items-center gap-2 rounded-2xl border border-white bg-white px-4 py-3 shadow-lg sm:-left-7">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e7f3ee] text-[#398566]"><CircleDollarSign className="h-5 w-5" /></span>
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
            <article key={title} className="rounded-2xl border border-border/80 bg-card p-6 shadow-[0_8px_28px_rgba(40,35,20,0.035)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_15px_36px_rgba(40,35,20,0.08)] sm:p-7">
              <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tint}`}><Icon className="h-5 w-5" /></span>
              <h3 className="mt-6 text-lg font-semibold tracking-tight text-foreground">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24 border-y border-border/70 bg-white/55">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:py-24">
          <div>
            <p className="page-eyebrow">Simple by design</p>
            <h2 className="text-balance text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">From details to done in a few clear steps.</h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground">Set up your workspace once. After that, creating an invoice is just the details that change.</p>
            <Button asChild className="mt-7 rounded-full px-5"><Link href="/sign-up">Make your first invoice <ArrowRight className="h-4 w-4" /></Link></Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["01", "Add your details", "Set up your business and billing information."],
              ["02", "Choose a customer", "Keep client details ready for the next invoice."],
              ["03", "Preview and send", "Check the finished invoice, then download or email it."],
            ].map(([number, title, text]) => (
              <div key={number} className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6">
                <span className="text-xs font-bold tracking-[0.14em] text-primary">{number}</span>
                <h3 className="mt-5 text-base font-semibold text-foreground">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-16 sm:px-8 lg:py-20">
        <div className="flex flex-col gap-6 rounded-[1.75rem] bg-[#24263b] px-7 py-9 text-white sm:px-10 sm:py-11 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#c2bcff]">Open source, thoughtfully made</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">A straightforward workspace for the work you do every day.</h2>
            <p className="mt-3 text-sm leading-6 text-white/70">Welp is free to use and built in the open. Keep your billing workflow organized without adding another complicated system.</p>
          </div>
          <Button asChild variant="secondary" className="w-fit shrink-0 rounded-full bg-white px-5 text-[#24263b] hover:bg-white/90">
            <a href="https://github.com/Aryankpoor/welp" target="_blank" rel="noreferrer">Explore the project <ArrowUpRight className="h-4 w-4" /></a>
          </Button>
        </div>
      </section>

      <footer className="border-t border-border/70 bg-white/45">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-7 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p><span className="font-semibold text-foreground">welp.</span> A calmer way to invoice.</p>
          <div className="flex items-center gap-5">
            <a href="https://github.com/Aryankpoor/welp" target="_blank" rel="noreferrer" className="transition hover:text-foreground">GitHub</a>
            <Link href="/sign-in" className="transition hover:text-foreground">Sign in</Link>
            <span>Made for independent work</span>
          </div>
        </div>
        <Analytics />
      </footer>
    </main>
  );
}
