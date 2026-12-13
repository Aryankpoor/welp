"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const steps = [
  { title: "Welcome to your Welp workspace", text: "This short guide shows the path from adding a customer to sending an invoice and recording what you receive. You can skip at any time and replay it from Help Center." },
  { title: "Start with a customer", text: "Save a customer's name, email, and billing address once. You can reuse those details on future invoices and update or remove the customer record from Customers." },
  { title: "Build a sample invoice", text: "Try entering an example customer, work description, and amount below. This is a private preview inside the guide: it will not create a saved invoice or send an email." },
  { title: "Review, download, or send", text: "In Create invoice, add line items, choose a customer, and set an optional due date. Review the generated invoice, then download it or send it by email." },
  { title: "Follow payment progress", text: "Invoice history keeps your invoices together. Open one to view its customer payment page, review uploaded proof, and record the amount you actually received. Welp never verifies a transfer for you." },
  { title: "Make the workspace yours", text: "Payment options hold the details used on invoices and your optional logo. Help Center has support contact and this replayable guide; Documentation explains each feature in more detail." },
]

export default function GuideWalkthrough() {
  const { data: session, isPending } = authClient.useSession()
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [sampleCustomer, setSampleCustomer] = useState("Jordan Lee")
  const [sampleItem, setSampleItem] = useState("Design consultation")
  const [sampleAmount, setSampleAmount] = useState("120")
  const [sampleReady, setSampleReady] = useState(false)

  useEffect(() => {
    if (!session || isPending) return
    let cancelled = false
    fetch("/api/onboarding/guide", { cache: "no-store" }).then(async (response) => {
      if (!response.ok) return
      const result = await response.json()
      if (!cancelled && !result.hasCompletedGuide) setOpen(true)
    }).catch(() => undefined)
    return () => { cancelled = true }
  }, [session, isPending])

  useEffect(() => {
    const replay = () => { setStep(0); setSampleReady(false); setOpen(true) }
    window.addEventListener("welp:replay-guide", replay)
    return () => window.removeEventListener("welp:replay-guide", replay)
  }, [])

  async function finish() {
    setOpen(false)
    try { await fetch("/api/onboarding/guide", { method: "POST" }) } catch { /* onboarding can be completed again later */ }
  }

  const currentStep = steps[step]
  const numericAmount = Number(sampleAmount)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <p className="page-eyebrow">Welp walkthrough · {step + 1} of {steps.length}</p>
          <DialogTitle>{currentStep.title}</DialogTitle>
          <DialogDescription>{currentStep.text}</DialogDescription>
        </DialogHeader>
        {step === 2 && <div className="space-y-4 border border-border bg-card p-4">
          <div className="space-y-2"><Label htmlFor="guide-customer">Sample customer</Label><Input id="guide-customer" value={sampleCustomer} onChange={(event) => { setSampleCustomer(event.target.value); setSampleReady(false) }} maxLength={120} /></div>
          <div className="space-y-2"><Label htmlFor="guide-item">Work or item</Label><Input id="guide-item" value={sampleItem} onChange={(event) => { setSampleItem(event.target.value); setSampleReady(false) }} maxLength={200} /></div>
          <div className="space-y-2"><Label htmlFor="guide-amount">Amount</Label><Input id="guide-amount" type="number" min="0.01" step="0.01" value={sampleAmount} onChange={(event) => { setSampleAmount(event.target.value); setSampleReady(false) }} /></div>
          <Button type="button" variant="outline" disabled={!sampleCustomer.trim() || !sampleItem.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0} onClick={() => setSampleReady(true)}>Preview sample invoice</Button>
          {sampleReady && <div className="border border-emerald-500/40 bg-emerald-500/5 p-4 text-sm"><p className="text-xs uppercase tracking-wider text-muted-foreground">Sample invoice · not saved</p><p className="mt-2 font-medium">Bill to {sampleCustomer}</p><p className="mt-1">{sampleItem}</p><p className="mt-3 text-lg font-semibold">${numericAmount.toFixed(2)}</p></div>}
        </div>}
        {step === 3 && <Link className="text-sm underline underline-offset-4" href="/dashboard" onClick={() => setOpen(false)}>Go to Create invoice</Link>}
        {step === 4 && <Link className="text-sm underline underline-offset-4" href="/history" onClick={() => setOpen(false)}>Open invoice history</Link>}
        {step === 5 && <div className="flex flex-wrap gap-4 text-sm"><Link className="underline underline-offset-4" href="/settings/payment-options" onClick={() => setOpen(false)}>Payment options</Link><Link className="underline underline-offset-4" href="/help" onClick={() => setOpen(false)}>Help Center</Link><Link className="underline underline-offset-4" href="/documentation" onClick={() => setOpen(false)}>Documentation</Link></div>}
        <DialogFooter className="flex-row justify-between sm:justify-between">
          <Button variant="ghost" onClick={() => void finish()}>Skip guide</Button>
          <div className="flex gap-2">{step > 0 && <Button variant="outline" onClick={() => setStep((value) => value - 1)}>Back</Button>}{step < steps.length - 1 ? <Button onClick={() => setStep((value) => value + 1)}>Continue</Button> : <Button onClick={() => void finish()}>Finish guide</Button>}</div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
