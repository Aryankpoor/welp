"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { ArrowUpRight, FileText, Pencil, Plus, Trash2 } from "lucide-react"
import { useCurrentUser } from "@/lib/use-current-user"
import { Button } from "@/components/ui/button"
import { formatInvoiceNumber } from "@/lib/invoice-number"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { FeedbackDialog, type Feedback } from "@/app/components/FeedbackDialog"

interface InvoiceSummary {
  id: number
  customer_id: string
  total_amount: string | number
  amount_received?: string | number
  currency: string
  payment_status?: string
  payment_link_accessed_at?: string | null
  customer_marked_paid_at?: string | null
  payment_paid_at?: string | null
  due_date?: string | null
  invoice_sent_at?: string | null
  downloaded_at?: string | null
  upiEnabled?: boolean
}

function invoiceActivity(invoice: InvoiceSummary) {
  const now = new Date()
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`
  if (invoice.payment_status === "partial") {
    const symbol = invoice.currency || "$"
    const code = ({ "$": "USD", "€": "EUR", "£": "GBP", "CA$": "CAD", "₹": "INR", "AU$": "AUD", "¥": "CNY", "JP¥": "JPY" } as Record<string, string>)[symbol] || symbol
    const format = (value: string | number) => Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    return { text: `Partial payment received · ${code} ${symbol}${format(invoice.amount_received || 0)} out of ${code} ${symbol}${format(invoice.total_amount)}`, color: "text-emerald-300" }
  }
  if (invoice.payment_status === "paid") {
    const paidDate = invoice.payment_paid_at?.slice(0, 10)
    return invoice.due_date && paidDate && paidDate > invoice.due_date
      ? { text: "Payment received after due date", color: "text-lime-400" }
      : { text: "Payment received", color: "text-emerald-400" }
  }
  if (invoice.due_date && invoice.due_date < today) return { text: "Payment not received by due date", color: "text-rose-400" }
  if (invoice.payment_status === "customer_claimed") return { text: "Customer reported payment · verify", color: "text-amber-300" }
  if (invoice.upiEnabled && invoice.payment_link_accessed_at) return { text: "Payment page accessed", color: "text-amber-300" }
  if (invoice.invoice_sent_at) return { text: "Invoice sent", color: "text-sky-400" }
  if (invoice.downloaded_at) return { text: "Invoice downloaded", color: "text-foreground" }
  return null
}

export default function History() {
  const { isLoaded, isSignedIn, user } = useCurrentUser()
  const [invoices, setInvoices] = useState<InvoiceSummary[]>([])
  const [deleteTarget, setDeleteTarget] = useState<InvoiceSummary | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const fetchInvoices = useCallback(async () => {
    try {
      const res = await fetch("/api/invoices")
      const data = await res.json()
      setInvoices((data.invoices ?? []).map((invoice: InvoiceSummary) => ({ ...invoice, upiEnabled: data.upiEnabled })))
    } catch (err) {
      console.error(err)
    }
  }, [user])

  useEffect(() => { if (isSignedIn) fetchInvoices() }, [fetchInvoices, isSignedIn])

  const deleteInvoice = async () => {
    if (!deleteTarget) return
    setDeleteBusy(true)
    try {
      const response = await fetch(`/api/invoices/${deleteTarget.id}`, { method: "DELETE" })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Invoice could not be deleted.")
      setInvoices((current) => current.filter((invoice) => invoice.id !== deleteTarget.id))
      setFeedback({ title: "Invoice deleted", message: data.message })
      setDeleteTarget(null)
    } catch (error) {
      setFeedback({ kind: "error", title: "Couldn’t delete invoice", message: error instanceof Error ? error.message : "Please try again." })
    } finally {
      setDeleteBusy(false)
    }
  }

  if (!isLoaded || !isSignedIn) return <div className="flex min-h-[70vh] items-center justify-center text-sm text-muted-foreground">Loading your workspace…</div>

  return (
    <main className="workspace-page">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><p className="page-eyebrow">Your workspace</p><h1 className="page-title">Invoice history</h1><p className="page-description">A clear record of the work you’ve billed for.</p></div>
        <Button asChild className="rounded-xl"><Link href="/dashboard"><Plus className="mr-2 h-4 w-4" />Create invoice</Link></Button>
      </header>
      <section className="surface-panel overflow-hidden">
        <div className="flex items-center justify-between border-b px-5 py-4 sm:px-6"><div><h2 className="font-semibold">All invoices</h2><p className="mt-1 text-sm text-muted-foreground">{invoices.length} {invoices.length === 1 ? "invoice" : "invoices"}</p></div><span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">Latest first</span></div>
        {invoices.length ? <div className="divide-y">{invoices.map((invoice) => (
          <div key={invoice.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 transition-colors hover:bg-muted/40 sm:px-6">
            <div className="flex min-w-0 items-center gap-4"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary"><FileText className="h-5 w-5" /></span><div className="min-w-0"><p className="font-semibold">{formatInvoiceNumber(invoice.id)}</p><p className="mt-1 truncate text-sm text-muted-foreground">Issued to {invoice.customer_id}</p>{invoiceActivity(invoice) && <p className={`mt-1 text-xs font-medium ${invoiceActivity(invoice)!.color}`}>{invoiceActivity(invoice)!.text}</p>}</div></div>
            <div className="ml-auto flex flex-wrap items-center justify-end gap-2 sm:gap-3"><p className="mr-2 font-semibold tabular-nums">{invoice.currency || "$"}{Number(invoice.total_amount).toLocaleString()}</p><Button asChild variant="outline" size="sm" className="rounded-xl"><Link href={{ pathname: `/invoices/${invoice.id}`, query: { customer: invoice.customer_id } }}>View<ArrowUpRight className="ml-2 h-4 w-4" /></Link></Button><Button asChild variant="outline" size="sm" className="rounded-xl"><Link href={{ pathname: `/invoices/${invoice.id}`, query: { customer: invoice.customer_id, edit: "1" } }}><Pencil className="mr-2 h-4 w-4" />Edit</Link></Button><Button variant="outline" size="sm" className="rounded-xl text-destructive hover:text-destructive" onClick={() => setDeleteTarget(invoice)}><Trash2 className="mr-2 h-4 w-4" />Delete</Button></div>
          </div>
        ))}</div> : <div className="px-6 py-16 text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-muted-foreground"><FileText className="h-6 w-6" /></span><h3 className="mt-4 font-semibold">Nothing billed yet</h3><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">Your invoices will show up here. Create your first one when you’re ready.</p><Button asChild className="mt-5 rounded-xl"><Link href="/dashboard">Create an invoice</Link></Button></div>}
      </section>
      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open && !deleteBusy) setDeleteTarget(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleteTarget ? formatInvoiceNumber(deleteTarget.id) : "invoice"} permanently?</AlertDialogTitle>
            <AlertDialogDescription>This removes the invoice and its attached customer payment proof files from Welp. This cannot be undone. Download or save a copy first if you need one.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel disabled={deleteBusy}>Keep invoice</AlertDialogCancel><AlertDialogAction disabled={deleteBusy} onClick={(event) => { event.preventDefault(); void deleteInvoice() }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{deleteBusy ? "Deleting…" : "Delete permanently"}</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <FeedbackDialog feedback={feedback} onClose={() => setFeedback(null)} />
    </main>
  )
}
