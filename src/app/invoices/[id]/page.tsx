"use client"

import React, { useRef, useEffect, useCallback, useState } from "react"
import { useReactToPrint } from "react-to-print"
import InvoiceTable from "@/app/components/InvoiceTable"
import { useCurrentUser } from "@/lib/use-current-user"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Download, ExternalLink, Eye, FileText, Pencil, Plus, Send, Trash2 } from "lucide-react"
import Link from "next/link"
import { FeedbackDialog, type Feedback } from "@/app/components/FeedbackDialog"
import { formatInvoiceNumber } from "@/lib/invoice-number"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface Customer {
  name: string
  address: string
  email: string
}

interface BankInfo {
  account_name: string
  account_information: string
  upi_id: string | null
  currency: string
  show_upi_id_on_invoice: boolean
}

interface Invoice {
  id: string
  customer_id: string
  title: string
  total_amount: number
  currency: string
  show_upi_id: boolean
  items: string
  created_at: string
  payment_token: string | null
  payment_status: "unpaid" | "customer_claimed" | "paid" | "partial" | "delayed"
  amount_received: string | number
  payment_link_expires_at: string | null
  payment_link_accessed_at: string | null
  customer_marked_paid_at: string | null
  payment_paid_at: string | null
  due_date: string | null
}

interface ProofFile { id: number; file_name: string; content_type: string; file_size: number; created_at: string }

const formatDateString = (dateString: string): string => {
  const date = new Date(dateString)
  return `${date.getDate()} ${date.toLocaleString("default", { month: "long" })}, ${date.getFullYear()}`
}

export default function Invoices() {
  const { isLoaded, isSignedIn, user } = useCurrentUser()
  const { id } = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const router = useRouter()
  const [customer, setCustomer] = useState<Customer | undefined>()
  const [bankInfo, setBankInfo] = useState<BankInfo | undefined>()
  const [invoice, setInvoice] = useState<Invoice | undefined>()
  const [proofs, setProofs] = useState<ProofFile[]>([])
  const [viewingProof, setViewingProof] = useState<ProofFile | null>(null)
  const [paymentBusy, setPaymentBusy] = useState(false)
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false)
  const [partialAmount, setPartialAmount] = useState("")
  const [disabled, setDisabled] = useState(false)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [editBusy, setEditBusy] = useState(false)
  const [editCustomers, setEditCustomers] = useState<{ id: number; name: string }[]>([])
  const [editCustomerName, setEditCustomerName] = useState("")
  const [editTitle, setEditTitle] = useState("")
  const [editDueDate, setEditDueDate] = useState("")
  const [editItems, setEditItems] = useState<{ id: string; name: string; cost: number; quantity: number }[]>([])
  const editQueryInitialized = useRef(false)
  const name = searchParams.get("customer") as string
  const contentRef = useRef<HTMLDivElement>(null)
  const reactToPrintFn = useReactToPrint({ contentRef, onAfterPrint: () => { void fetch(`/api/invoices/${id}/downloaded`, { method: "POST" }) } })
  const isIndian = user?.nationality?.trim().toLowerCase() === "india"
  const showLinkActivity = isIndian && Boolean(bankInfo?.upi_id) && bankInfo?.currency === "₹"
  const partialAmountNumber = Number(partialAmount)
  const canRecordPartial = Number.isFinite(partialAmountNumber) && partialAmountNumber > 0 && partialAmountNumber < Number(invoice?.total_amount || 0)

  async function fetchData<T>(endpoint: string): Promise<T> {
    const response = await fetch(endpoint)
    if (!response.ok) throw new Error(`Failed to fetch from ${endpoint}: ${response.statusText}`)
    return response.json()
  }

  const getAllInvoiceData = useCallback(async () => {
    try {
      const [customerData, bankInfoData, invoiceData, customersData] = await Promise.all([
        fetchData<any>(`/api/customers/single?name=${name}`),
        fetchData<any>("/api/bank-info"),
        fetchData<any>(`/api/invoices/single?id=${id}`),
        fetchData<any>("/api/customers"),
      ])
      setCustomer(customerData?.customer[0])
      setBankInfo(bankInfoData?.bankInfo[0])
      setInvoice(invoiceData?.invoice[0])
      setProofs(invoiceData?.proofs ?? [])
      setEditCustomers(customersData?.customers ?? [])
    } catch (error) {
      console.error(error)
    }
  }, [id, name])

  useEffect(() => {
    if (user) void getAllInvoiceData()
  }, [user, getAllInvoiceData])

  const openEditInvoice = useCallback(() => {
    if (!invoice) return
    setEditCustomerName(invoice.customer_id || name || "")
    setEditTitle(invoice.title)
    setEditDueDate(invoice.due_date || "")
    try {
      setEditItems(JSON.parse(invoice.items).map((item: any, index: number) => ({ id: String(item.id || `line-${index}`), name: String(item.name || ""), cost: Number(item.cost), quantity: Number(item.quantity) })))
    } catch {
      setEditItems([])
    }
    setEditOpen(true)
  }, [invoice, name])

  useEffect(() => {
    if (!invoice || searchParams.get("edit") !== "1" || editQueryInitialized.current) return
    editQueryInitialized.current = true
    openEditInvoice()
  }, [invoice, name, openEditInvoice, searchParams])

  const saveInvoice = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setEditBusy(true)
    try {
      const response = await fetch(`/api/invoices/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerName: editCustomerName, title: editTitle, dueDate: editDueDate || null, items: editItems }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || "Invoice could not be updated.")
      setInvoice(result.invoice)
      setEditOpen(false)
      router.replace(`/invoices/${id}?customer=${encodeURIComponent(editCustomerName)}`)
      setFeedback({ title: "Invoice updated", message: result.message || "Your changes have been saved." })
    } catch (error) {
      setFeedback({ kind: "error", title: "Couldn’t update invoice", message: error instanceof Error ? error.message : "Please try again." })
    } finally {
      setEditBusy(false)
    }
  }

  const handleSendInvoice = async () => {
    try {
      setDisabled(true)
      const request = await fetch("/api/invoices/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoiceID: id }),
      })
      const response = await request.json()
      if (!request.ok) throw new Error(response.message || "The invoice could not be sent.")
      setFeedback({ title: "Invoice sent", message: response.message || "Your invoice email has been sent to the customer." })
    } catch (error) {
      console.error(error)
      setFeedback({ kind: "error", title: "Couldn’t send invoice", message: error instanceof Error ? error.message : "Please try again in a moment." })
    } finally {
      setDisabled(false)
    }
  }

  const updatePaymentStatus = async (status: "paid" | "partial" | "unpaid", amountReceived?: number) => {
    setPaymentBusy(true)
    try {
      const response = await fetch(`/api/invoices/${id}/payment-status`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status, amountReceived }),
      })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.message || "Payment status could not be updated.")
      setInvoice((current) => current ? { ...current, payment_status: status, amount_received: payload.amount_received, payment_status_updated_at: new Date().toISOString() } as Invoice : current)
      setPaymentDialogOpen(false)
      setFeedback({ title: status === "paid" ? "Marked as paid" : "Marked as unpaid", message: payload.message })
    } catch (error) {
      setFeedback({ kind: "error", title: "Couldn’t update payment status", message: error instanceof Error ? error.message : "Please try again." })
    } finally { setPaymentBusy(false) }
  }

  if (!isLoaded || !isSignedIn) {
    return <div className="flex h-screen w-full items-center justify-center"><p>Loading...</p></div>
  }

  return (
    <main className="workspace-page">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4 print:hidden">
        <div><Link href="/history" className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Back to invoices</Link><p className="page-eyebrow">View</p><h1 className="page-title">{formatInvoiceNumber(id)}</h1></div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-xl" onClick={openEditInvoice} disabled={invoice?.payment_status !== "unpaid" || proofs.length > 0}><Pencil className="mr-2 h-4 w-4" />Edit invoice</Button>
          <Button variant="outline" className="rounded-xl" onClick={() => reactToPrintFn()}><Download className="mr-2 h-4 w-4" />Download</Button>
          <Button className="rounded-xl" onClick={handleSendInvoice} disabled={disabled}><Send className="mr-2 h-4 w-4" />{disabled ? "Sending…" : "Send invoice"}</Button>
        </div>
      </div>
      <Card className="invoice-paper mx-auto w-full max-w-4xl overflow-hidden rounded-3xl border-0 bg-white text-slate-900" ref={contentRef}>
        <CardContent className="p-7 sm:p-12">
          <div className="mb-12 flex flex-wrap items-start justify-between gap-8 border-b border-slate-200 pb-8">
            <div>{invoice?.payment_token && <img src={`/api/public/pay/${invoice.payment_token}/logo`} alt="Invoice issuer logo" className="mb-5 max-h-16 max-w-48 object-contain" onError={(event) => { event.currentTarget.style.display = "none" }} />}<span className="brand-mark mb-5 print:hidden"><Download className="h-5 w-5" /></span><p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">INVOICE</p><p className="mt-2 text-3xl font-semibold tracking-tight">{formatInvoiceNumber(id)}</p></div>
            <div className="text-right"><p className="text-sm font-semibold">{bankInfo?.account_name}</p><p className="text-sm text-slate-500">{invoice?.created_at ? formatDateString(invoice.created_at) : ""}</p>{invoice?.due_date && <p className="mt-2 text-sm text-slate-500">Due {formatDateString(`${invoice.due_date}T00:00:00`)}</p>}</div>
          </div>
          <div className="mb-10 grid gap-8 sm:grid-cols-2">
            <div><h2 className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Billed to</h2><p className="font-semibold">{customer?.name}</p><p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-600">{customer?.address}</p><p className="text-sm text-slate-600">{customer?.email}</p></div>
            <div>
              <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Payment information</h2>
              <p className="font-semibold">{bankInfo?.account_name}</p>
              {bankInfo?.account_information && <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-600">{bankInfo.account_information}</p>}
              {isIndian && invoice?.show_upi_id && bankInfo?.upi_id && bankInfo.currency === "₹" && <p className="mt-1 text-sm text-slate-600">UPI ID: {bankInfo.upi_id}</p>}
            </div>
          </div>
          <div className="mb-6"><h2 className="mb-4 text-lg font-semibold">{invoice?.title}</h2>{invoice?.items && <InvoiceTable itemList={JSON.parse(invoice.items)} />}</div>
          <div className="flex justify-end border-t border-slate-200 pt-6"><div className="min-w-56"><p className="flex justify-between gap-8 text-sm text-slate-500"><span>Total due</span><span className="text-2xl font-semibold text-slate-900">{invoice?.currency || bankInfo?.currency}{invoice?.total_amount ? Number(invoice.total_amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00"}</span></p></div></div>
        </CardContent>
      </Card>
      {invoice?.payment_token && <section className="surface-panel mx-auto mt-6 max-w-4xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><p className="page-eyebrow">Customer payment page</p><h2 className="text-xl font-medium">Payment follow-up</h2><p className="mt-2 text-sm text-muted-foreground">Review customer-submitted proof and verify funds independently before marking an invoice paid.</p></div>
          <a href={`/pay/${invoice.payment_token}`} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 border border-border px-3 text-sm hover:bg-secondary">Open payment page <ExternalLink className="h-4 w-4" /></a>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <p className="border border-border bg-background p-4 text-sm"><span className="text-muted-foreground">Status</span><br /><strong className="mt-1 inline-block capitalize">{invoice.payment_status === "paid" ? "Paid in full" : invoice.payment_status === "partial" ? `Partial payment · ${invoice.currency}${Number(invoice.amount_received || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} of ${invoice.currency}${Number(invoice.total_amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : invoice.due_date && new Date(`${invoice.due_date}T23:59:59`).getTime() < Date.now() ? "Payment not received by due date" : invoice.payment_status === "customer_claimed" ? "Customer reported payment" : invoice.payment_status.replace("_", " ")}</strong></p>
          {showLinkActivity && <p className="border border-border bg-background p-4 text-sm"><span className="text-muted-foreground">Payment page activity</span><br /><strong className="mt-1 inline-block">{invoice.payment_link_accessed_at ? `First accessed ${new Date(invoice.payment_link_accessed_at).toLocaleString()}` : "Not accessed yet"}</strong></p>}
        </div>
        {showLinkActivity && invoice.payment_link_accessed_at && <div className="mt-4 border border-border p-4 text-sm"><p>Payment page accessed. Please verify payment before marking the invoice as paid.</p><p className="mt-2 text-xs text-muted-foreground">This records that the payment page opened. Email security tools may open links automatically, so access does not confirm that the customer viewed or paid it.</p></div>}
        {invoice.customer_marked_paid_at && <p className="mt-3 border border-amber-500/40 bg-amber-500/5 p-4 text-sm">Payment marked as completed by customer. Please verify payment.</p>}
        {invoice.payment_link_expires_at && Date.now() > new Date(invoice.payment_link_expires_at).getTime() && <p className="mt-3 border border-amber-500/40 bg-amber-500/5 p-4 text-sm">Payment link expired. Please verify payment if the customer says they paid. The link remains usable.</p>}
        {proofs.length > 0 && <div className="mt-6"><h3 className="text-sm font-medium">Customer payment proof</h3><p className="mt-1 text-xs text-muted-foreground">View files here or download a copy. Verify the transfer independently.</p><div className="mt-3 divide-y border border-border">{proofs.map((proof) => <div key={proof.id} className="px-4 py-3"><div className="flex flex-wrap items-center justify-between gap-3"><span className="flex items-center gap-2 text-sm"><FileText className="h-4 w-4 text-muted-foreground" />{proof.file_name}<span className="text-xs text-muted-foreground">({(proof.file_size / 1024 / 1024).toFixed(1)} MB)</span></span><span className="flex items-center gap-4"><button type="button" onClick={() => setViewingProof(proof)} className="inline-flex items-center gap-2 text-sm underline underline-offset-4"><Eye className="h-4 w-4" />View</button><a href={`/api/invoices/${id}/proofs/${proof.id}?download=1`} className="inline-flex items-center gap-2 text-sm underline underline-offset-4"><Download className="h-4 w-4" />Download</a></span></div></div>)}</div><p className="mt-3 border border-amber-500/40 bg-amber-500/5 p-4 text-sm">The following is the attached proof of payment by the customer. Please verify payment before marking the invoice as paid.</p></div>}
        <div className="mt-6 flex flex-wrap gap-3 border-t border-border pt-5"><Button disabled={paymentBusy || invoice.payment_status === "paid"} onClick={() => { setPartialAmount(""); setPaymentDialogOpen(true) }}>{invoice.payment_status === "partial" ? "Update payment received" : "Mark as paid"}</Button>{(invoice.payment_status === "paid" || invoice.payment_status === "partial") && <Button variant="outline" disabled={paymentBusy} onClick={() => void updatePaymentStatus("unpaid")}>Mark as unpaid</Button>}</div>
      </section>}
      <Dialog open={editOpen} onOpenChange={(open) => {
        if (!open && !editBusy) {
          setEditOpen(false)
          router.replace(`/invoices/${id}?customer=${encodeURIComponent(editCustomerName || name)}`)
        }
      }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader><DialogTitle>Edit invoice</DialogTitle><DialogDescription>Update the invoice details and line items. Invoices with recorded payments or customer-submitted proof cannot be edited. If you already emailed this invoice, send it again after saving so the customer receives the revision.</DialogDescription></DialogHeader>
          {(invoice?.payment_status !== "unpaid" || proofs.length > 0) && <p className="border border-amber-500/40 bg-amber-500/5 p-3 text-sm">This invoice has a recorded payment or submitted payment proof, so its details are locked to preserve the payment record.</p>}
          <form onSubmit={saveInvoice} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="edit-invoice-customer">Customer</Label><select id="edit-invoice-customer" value={editCustomerName} onChange={(event) => setEditCustomerName(event.target.value)} className="h-11 w-full border border-input bg-background px-3 text-sm" required>{editCustomers.map((entry) => <option key={entry.id} value={entry.name}>{entry.name}</option>)}</select></div>
              <div className="space-y-2"><Label htmlFor="edit-invoice-due-date">Due date <span className="text-muted-foreground">(optional)</span></Label><Input id="edit-invoice-due-date" type="date" value={editDueDate} onChange={(event) => setEditDueDate(event.target.value)} /></div>
            </div>
            <div className="space-y-2"><Label htmlFor="edit-invoice-title">Invoice title</Label><Input id="edit-invoice-title" value={editTitle} onChange={(event) => setEditTitle(event.target.value)} maxLength={200} required /></div>
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3"><Label>Line items</Label><Button type="button" variant="outline" size="sm" onClick={() => setEditItems((items) => [...items, { id: `line-${Date.now()}`, name: "", cost: 1, quantity: 1 }])}><Plus className="mr-1 h-4 w-4" />Add item</Button></div>
              {editItems.map((item, index) => <div key={item.id} className="grid gap-2 border border-border p-3 sm:grid-cols-[minmax(0,1fr)_7rem_6rem_auto]">
                <div className="space-y-1"><Label htmlFor={`edit-item-name-${index}`}>Name</Label><Input id={`edit-item-name-${index}`} value={item.name} onChange={(event) => setEditItems((items) => items.map((candidate, i) => i === index ? { ...candidate, name: event.target.value } : candidate))} maxLength={200} required /></div>
                <div className="space-y-1"><Label htmlFor={`edit-item-cost-${index}`}>Cost</Label><Input id={`edit-item-cost-${index}`} type="number" min="0.01" step="0.01" value={item.cost} onChange={(event) => setEditItems((items) => items.map((candidate, i) => i === index ? { ...candidate, cost: Number(event.target.value) } : candidate))} required /></div>
                <div className="space-y-1"><Label htmlFor={`edit-item-quantity-${index}`}>Quantity</Label><Input id={`edit-item-quantity-${index}`} type="number" min="1" step="1" value={item.quantity} onChange={(event) => setEditItems((items) => items.map((candidate, i) => i === index ? { ...candidate, quantity: Number(event.target.value) } : candidate))} required /></div>
                <Button type="button" variant="ghost" size="icon" className="self-end text-destructive" aria-label={`Remove item ${index + 1}`} disabled={editItems.length <= 1} onClick={() => setEditItems((items) => items.filter((_, i) => i !== index))}><Trash2 className="h-4 w-4" /></Button>
              </div>)}
            </div>
            <p className="text-right text-sm text-muted-foreground">New total: <strong className="text-foreground">{invoice?.currency}{editItems.reduce((sum, item) => sum + item.cost * item.quantity, 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></p>
            <DialogFooter><Button type="button" variant="outline" disabled={editBusy} onClick={() => { setEditOpen(false); router.replace(`/invoices/${id}?customer=${encodeURIComponent(editCustomerName || name)}`) }}>Cancel</Button><Button type="submit" disabled={editBusy || editItems.length === 0 || invoice?.payment_status !== "unpaid" || proofs.length > 0}>{editBusy ? "Saving…" : "Save invoice"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}><DialogContent><DialogHeader><DialogTitle>Record payment received</DialogTitle><DialogDescription>Choose whether this invoice was paid in full or record the total amount received so far. Welp does not verify the transfer.</DialogDescription></DialogHeader><div className="space-y-3"><p className="text-sm text-muted-foreground">Invoice total: {invoice?.currency}{Number(invoice?.total_amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p><div className="space-y-2"><Label htmlFor="partial-amount">Total received so far</Label><Input id="partial-amount" type="number" inputMode="decimal" min="0.01" max={Math.max(0, Number(invoice?.total_amount || 0) - 0.01)} step="0.01" value={partialAmount} onChange={(event) => setPartialAmount(event.target.value)} placeholder="e.g. 125.50" /><p className="text-xs text-muted-foreground">Enter a positive amount below the invoice total. Decimals are supported.</p></div></div><DialogFooter className="gap-2 sm:gap-2"><Button type="button" variant="outline" disabled={paymentBusy || !canRecordPartial} onClick={() => void updatePaymentStatus("partial", partialAmountNumber)}>{paymentBusy ? "Saving…" : "Record partial payment"}</Button><Button type="button" disabled={paymentBusy} onClick={() => void updatePaymentStatus("paid")}>{paymentBusy ? "Saving…" : "Paid in full"}</Button></DialogFooter></DialogContent></Dialog>
      {viewingProof && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4" role="presentation" onClick={() => setViewingProof(null)}><section role="dialog" aria-modal="true" aria-labelledby="proof-view-title" className="flex h-[90vh] w-full max-w-5xl flex-col border border-border bg-card p-4" onClick={(event) => event.stopPropagation()}><div className="mb-3 flex items-center justify-between gap-4"><h2 id="proof-view-title" className="truncate text-sm font-medium">{viewingProof.file_name}</h2><Button variant="outline" onClick={() => setViewingProof(null)}>Close</Button></div>{viewingProof.content_type.startsWith("image/") ? <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-black"><img src={`/api/invoices/${id}/proofs/${viewingProof.id}`} alt={viewingProof.file_name} className="max-h-full max-w-full object-contain" /></div> : <iframe title={viewingProof.file_name} src={`/api/invoices/${id}/proofs/${viewingProof.id}`} className="min-h-0 flex-1 border-0 bg-white" />}</section></div>}
      <FeedbackDialog feedback={feedback} onClose={() => setFeedback(null)} />
    </main>
  )
}
