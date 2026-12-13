"use client"

import { BookOpen, LifeBuoy, RotateCcw } from "lucide-react"
import Link from "next/link"
import ContactDialog from "@/app/components/ContactDialog"
import { Button } from "@/components/ui/button"

export default function HelpCenterPage() {
  function replayGuide() { window.dispatchEvent(new Event("welp:replay-guide")) }
  return <main className="workspace-page">
    <header className="mb-8"><p className="page-eyebrow">Help and support</p><h1 className="page-title">Help Center</h1><p className="page-description">Find an answer, revisit the walkthrough, or get in touch.</p></header>
    <div className="grid gap-4 md:grid-cols-2">
      <section className="surface-panel p-6 sm:p-8"><span className="brand-mark"><BookOpen className="h-5 w-5" /></span><h2 className="mt-5 text-xl font-semibold">Browse the documentation</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Step-by-step explanations for customers, invoices, payments, account settings, privacy, and the developer stack.</p><Button asChild className="mt-5"><Link href="/documentation">Open documentation</Link></Button></section>
      <section className="surface-panel p-6 sm:p-8"><span className="brand-mark"><RotateCcw className="h-5 w-5" /></span><h2 className="mt-5 text-xl font-semibold">Replay the first-time guide</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Walk through the main workflow again and build a sample invoice preview. The sample stays in the guide and is never saved or sent.</p><Button className="mt-5" onClick={replayGuide}>Replay walkthrough</Button></section>
      <section className="surface-panel p-6 sm:col-span-2 sm:p-8"><span className="brand-mark"><LifeBuoy className="h-5 w-5" /></span><h2 className="mt-5 text-xl font-semibold">Contact support</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Send a message using the form or email us directly. The form routes to our support inbox through Resend; replies go to the address you provide.</p><div className="mt-5 flex flex-wrap items-center gap-4"><ContactDialog /><a className="text-sm underline underline-offset-4" href="mailto:aryankap.hatbox791@simplelogin.fr">aryankap.hatbox791@simplelogin.fr</a></div></section>
    </div>
  </main>
}
