"use client"

import React, { useRef, useEffect, useCallback, useState } from "react"
import { useReactToPrint } from "react-to-print"
import InvoiceTable from "@/app/components/InvoiceTable"
import { useCurrentUser } from "@/lib/use-current-user"
import { useParams, useSearchParams } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Download, ExternalLink, FileText, Send, Trash2 } from "lucide-react"
import Link from "next/link"
import { FeedbackDialog, type Feedback } from "@/app/components/FeedbackDialog"
import { formatInvoiceNumber } from "@/lib/invoice-number"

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
}

interface Invoice {
  id: string
  title: string
  total_amount: number
  items: string
  created_at: string
  payment_token: string | null
  payment_status: "unpaid" | "customer_claimed" | "paid" | "delayed"
  payment_link_expires_at: string | null
  payment_link_accessed_at: string | null
  customer_marked_paid_at: string | null
  payment_paid_at: string | null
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
  const [customer, setCustomer] = useState<Customer | undefined>()
  const [bankInfo, setBankInfo] = useState<BankInfo | undefined>()
  const [invoice, setInvoice] = useState<Invoice | undefined>()
  const [proofs, setProofs] = useState<ProofFile[]>([])
  const [proofToDelete, setProofToDelete] = useState<ProofFile | null>(null)
  const [paymentBusy, setPaymentBusy] = useState(false)
  const [disabled, setDisabled] = useState(false)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const name = searchParams.get("customer") as string
  const contentRef = useRef<HTMLDivElement>(null)
  const reactToPrintFn = useReactToPrint({ contentRef })
  const isIndian = user?.nationality?.trim().toLowerCase() === "india"

  async function fetchData<T>(endpoint: string): Promise<T> {
    const response = await fetch(endpoint)
    if (!response.ok) throw new Error(`Failed to fetch from ${endpoint}: ${response.statusText}`)
    return response.json()
  }

  const getAllInvoiceData = useCallback(async () => {
    try {
      const [customerData, bankInfoData, invoiceData] = await Promise.all([
        fetchData<any>(`/api/customers/single?name=${name}`),
        fetchData<any>("/api/bank-info"),
        fetchData<any>(`/api/invoices/single?id=${id}`),
      ])
      setCustomer(customerData?.customer[0])
      setBankInfo(bankInfoData?.bankInfo[0])
      setInvoice(invoiceData?.invoice[0])
      setProofs(invoiceData?.proofs ?? [])
    } catch (error) {
      console.error(error)
    }
  }, [id, name])

  useEffect(() => {
    if (user) void getAllInvoiceData()
  }, [user, getAllInvoiceData])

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

  const updatePaymentStatus = async (status: "paid" | "delayed") => {
    setPaymentBusy(true)
    try {
      const response = await fetch(`/api/invoices/${id}/payment-status`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }),
      })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.message || "Payment status could not be updated.")
      setInvoice((current) => current ? { ...current, payment_status: status, payment_status_updated_at: new Date().toISOString() } as Invoice : current)
      setFeedback({ title: status === "paid" ? "Marked as paid" : "Marked as delayed", message: payload.message })
    } catch (error) {
      setFeedback({ kind: "error", title: "Couldn’t update payment status", message: error instanceof Error ? error.message : "Please try again." })
    } finally { setPaymentBusy(false) }
  }

  const removeProof = async () => {
    if (!proofToDelete) return
    setPaymentBusy(true)
    try {
      const response = await fetch(`/api/invoices/${id}/proofs/${proofToDelete.id}`, { method: "DELETE" })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.message || "Proof file could not be deleted.")
      setProofs((current) => current.filter((proof) => proof.id !== proofToDelete.id))
      setFeedback({ title: "Proof deleted", message: "The uploaded payment proof was deleted from Welp storage." })
      setProofToDelete(null)
    } catch (error) {
      setFeedback({ kind: "error", title: "Couldn’t delete proof", message: error instanceof Error ? error.message : "Please try again." })
    } finally { setPaymentBusy(false) }
  }

  if (!isLoaded || !isSignedIn) {
    return <div className="flex h-screen w-full items-center justify-center"><p>Loading...</p></div>
  }

  return (
    <main className="workspace-page">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4 print:hidden">
        <div><Link href="/history" className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Back to invoices</Link><p className="page-eyebrow">Preview</p><h1 className="page-title">{formatInvoiceNumber(id)}</h1></div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-xl" onClick={() => reactToPrintFn()}><Download className="mr-2 h-4 w-4" />Download</Button>
          <Button className="rounded-xl" onClick={handleSendInvoice} disabled={disabled}><Send className="mr-2 h-4 w-4" />{disabled ? "Sending…" : "Send invoice"}</Button>
        </div>
      </div>
      <Card className="invoice-paper mx-auto w-full max-w-4xl overflow-hidden rounded-3xl border-0 bg-white text-slate-900" ref={contentRef}>
        <CardContent className="p-7 sm:p-12">
          <div className="mb-12 flex flex-wrap items-start justify-between gap-8 border-b border-slate-200 pb-8">
            <div><span className="brand-mark mb-5 print:hidden"><Download className="h-5 w-5" /></span><p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">INVOICE</p><p className="mt-2 text-3xl font-semibold tracking-tight">{formatInvoiceNumber(id)}</p></div>
            <div className="text-right"><p className="text-sm font-semibold">{bankInfo?.account_name}</p><p className="text-sm text-slate-500">{invoice?.created_at ? formatDateString(invoice.created_at) : ""}</p></div>
          </div>
          <div className="mb-10 grid gap-8 sm:grid-cols-2">
            <div><h2 className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Billed to</h2><p className="font-semibold">{customer?.name}</p><p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-600">{customer?.address}</p><p className="text-sm text-slate-600">{customer?.email}</p></div>
            <div>
              <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Payment information</h2>
              <p className="font-semibold">{bankInfo?.account_name}</p>
              {bankInfo?.account_information && <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-600">{bankInfo.account_information}</p>}
              {isIndian && bankInfo?.upi_id && <p className="mt-1 text-sm text-slate-600">UPI ID: {bankInfo.upi_id}</p>}
            </div>
          </div>
          <div className="mb-6"><h2 className="mb-4 text-lg font-semibold">{invoice?.title}</h2>{invoice?.items && <InvoiceTable itemList={JSON.parse(invoice.items)} />}</div>
          <div className="flex justify-end border-t border-slate-200 pt-6"><div className="min-w-56"><p className="flex justify-between gap-8 text-sm text-slate-500"><span>Total due</span><span className="text-2xl font-semibold text-slate-900">{bankInfo?.currency}{invoice?.total_amount ? Number(invoice.total_amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00"}</span></p></div></div>
        </CardContent>
      </Card>
      {invoice?.payment_token && <section className="surface-panel mx-auto mt-6 max-w-4xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><p className="page-eyebrow">Manual UPI payment</p><h2 className="text-xl font-medium">Payment follow-up</h2><p className="mt-2 text-sm text-muted-foreground">Welp does not receive or verify funds. Check your bank or UPI app before marking an invoice paid.</p></div>
          <a href={`/pay/${invoice.payment_token}`} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 border border-border px-3 text-sm hover:bg-secondary">Open payment page <ExternalLink className="h-4 w-4" /></a>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <p className="border border-border bg-background p-4 text-sm"><span className="text-muted-foreground">Status</span><br /><strong className="mt-1 inline-block capitalize">{invoice.payment_status.replace("_", " ")}</strong></p>
          <p className="border border-border bg-background p-4 text-sm"><span className="text-muted-foreground">Link activity</span><br /><strong className="mt-1 inline-block">{invoice.payment_link_accessed_at ? `Accessed ${new Date(invoice.payment_link_accessed_at).toLocaleString()}` : "Not accessed yet"}</strong></p>
        </div>
        {invoice.payment_link_accessed_at && <div className="mt-4 border border-border p-4 text-sm"><p>Payment link accessed by customer. Please verify payment before marking the invoice as paid.</p><p className="mt-2 text-xs text-muted-foreground">This records that the payment page opened. Email security tools may open links automatically, so access does not confirm that the customer viewed or paid it.</p></div>}
        {invoice.customer_marked_paid_at && <p className="mt-3 border border-amber-500/40 bg-amber-500/5 p-4 text-sm">Payment marked as completed by customer. Please verify payment.</p>}
        {invoice.payment_link_expires_at && Date.now() > new Date(invoice.payment_link_expires_at).getTime() && <p className="mt-3 border border-amber-500/40 bg-amber-500/5 p-4 text-sm">Payment link expired. Please verify payment if the customer says they paid. The link remains usable.</p>}
        {proofs.length > 0 && <div className="mt-6"><h3 className="text-sm font-medium">Customer payment proof</h3><p className="mt-1 text-xs text-muted-foreground">The files below were attached by the customer. Review them and verify the payment independently.</p><div className="mt-3 divide-y border border-border">{proofs.map((proof) => <div key={proof.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"><span className="flex items-center gap-2 text-sm"><FileText className="h-4 w-4 text-muted-foreground" />{proof.file_name}<span className="text-xs text-muted-foreground">({(proof.file_size / 1024 / 1024).toFixed(1)} MB)</span></span><span className="flex items-center gap-4"><a href={`/api/invoices/${id}/proofs/${proof.id}`} className="inline-flex items-center gap-2 text-sm underline underline-offset-4"><Download className="h-4 w-4" />Download</a><button type="button" onClick={() => setProofToDelete(proof)} aria-label={`Delete ${proof.file_name}`} className="inline-flex items-center gap-1 text-sm text-destructive underline underline-offset-4"><Trash2 className="h-4 w-4" />Delete</button></span></div>)}</div><p className="mt-3 border border-amber-500/40 bg-amber-500/5 p-4 text-sm">The following is the attached proof of payment by the customer. Please verify payment before marking the invoice as paid.</p></div>}
        <div className="mt-6 flex flex-wrap gap-3 border-t border-border pt-5"><Button disabled={paymentBusy || invoice.payment_status === "paid"} onClick={() => void updatePaymentStatus("paid")}>Mark as paid</Button><Button variant="outline" disabled={paymentBusy || invoice.payment_status === "paid"} onClick={() => void updatePaymentStatus("delayed")}>Mark as delayed</Button></div>
      </section>}
      {proofToDelete && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="presentation"><section role="alertdialog" aria-modal="true" aria-labelledby="delete-proof-title" aria-describedby="delete-proof-description" className="w-full max-w-md border border-border bg-card p-6 shadow-2xl"><h2 id="delete-proof-title" className="text-lg font-medium">Delete this payment proof?</h2><p id="delete-proof-description" className="mt-2 text-sm leading-6 text-muted-foreground">This removes the file from Welp’s R2 bucket and invoice record. You cannot restore it from Welp after deletion.</p><div className="mt-6 flex justify-end gap-3"><Button variant="outline" disabled={paymentBusy} onClick={() => setProofToDelete(null)}>Keep file</Button><Button variant="destructive" disabled={paymentBusy} onClick={() => void removeProof()}>{paymentBusy ? "Deleting…" : "Delete proof"}</Button></div></section></div>}
      <FeedbackDialog feedback={feedback} onClose={() => setFeedback(null)} />
    </main>
  )
}
