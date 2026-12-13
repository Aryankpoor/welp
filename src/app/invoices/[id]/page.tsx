"use client"

import React, { useRef, useEffect, useCallback, useState } from "react"
import { useReactToPrint } from "react-to-print"
import InvoiceTable from "@/app/components/InvoiceTable"
import { useCurrentUser } from "@/lib/use-current-user"
import { useParams, useSearchParams } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Download, ExternalLink, Eye, FileText, Send } from "lucide-react"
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
  due_date: string | null
}

interface ProofFile { id: number; file_name: string; content_type: string; file_size: number; created_at: string; ai_review_status: string; ai_review_result: string | null; ai_reviewed_at: string | null }

function ProofReview({ proof }: { proof: ProofFile }) {
  let review: { assessment?: string; summary?: string; amountFound?: string | null; payeeIdFound?: string | null; referenceFound?: string | null; dateFound?: string | null; missingDetails?: string[]; inconsistencies?: string[] } | null = null
  try { review = proof.ai_review_result ? JSON.parse(proof.ai_review_result) : null } catch { review = { summary: "Review result could not be displayed." } }
  const title = proof.ai_review_status === "processing" ? "AI review in progress"
    : proof.ai_review_status === "complete"
    ? review?.assessment === "no_obvious_issues" ? "AI review: No obvious issues found" : review?.assessment === "needs_manual_review" ? "AI review: Please review these details" : "AI review: Could not verify these details"
    : proof.ai_review_status === "unavailable" ? "AI review unavailable" : "AI review not requested"
  return <div className="mt-3 border border-border bg-background p-3 text-xs leading-5"><p className="font-medium">{title}</p>{review?.summary && <p className="mt-1 text-muted-foreground">{review.summary}</p>}<dl className="mt-2 grid gap-x-4 gap-y-1 sm:grid-cols-2">{review?.amountFound && <div>Amount seen: {review.amountFound}</div>}{review?.payeeIdFound && <div>Payee ID seen: {review.payeeIdFound}</div>}{review?.referenceFound && <div>Reference seen: {review.referenceFound}</div>}{review?.dateFound && <div>Date seen: {review.dateFound}</div>}</dl>{Boolean(review?.missingDetails?.length) && <p className="mt-2 text-amber-300">Not visible: {review?.missingDetails?.join(", ")}</p>}{Boolean(review?.inconsistencies?.length) && <p className="mt-2 text-rose-300">Possible mismatches: {review?.inconsistencies?.join("; ")}</p>}<p className="mt-2 text-muted-foreground">Automated review can be wrong and does not establish that the receipt is genuine or funds settled. Verify payment in your own account.</p></div>
}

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
  const [viewingProof, setViewingProof] = useState<ProofFile | null>(null)
  const [reviewingProofId, setReviewingProofId] = useState<number | null>(null)
  const [paymentBusy, setPaymentBusy] = useState(false)
  const [disabled, setDisabled] = useState(false)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const name = searchParams.get("customer") as string
  const contentRef = useRef<HTMLDivElement>(null)
  const reactToPrintFn = useReactToPrint({ contentRef, onAfterPrint: () => { void fetch(`/api/invoices/${id}/downloaded`, { method: "POST" }) } })
  const isIndian = user?.nationality?.trim().toLowerCase() === "india"
  const showLinkActivity = isIndian && Boolean(bankInfo?.upi_id) && bankInfo?.currency === "₹"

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

  const updatePaymentStatus = async (status: "paid" | "unpaid") => {
    setPaymentBusy(true)
    try {
      const response = await fetch(`/api/invoices/${id}/payment-status`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }),
      })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.message || "Payment status could not be updated.")
      setInvoice((current) => current ? { ...current, payment_status: status, payment_status_updated_at: new Date().toISOString() } as Invoice : current)
      setFeedback({ title: status === "paid" ? "Marked as paid" : "Marked as unpaid", message: payload.message })
    } catch (error) {
      setFeedback({ kind: "error", title: "Couldn’t update payment status", message: error instanceof Error ? error.message : "Please try again." })
    } finally { setPaymentBusy(false) }
  }

  const requestProofReview = async (proof: ProofFile) => {
    setReviewingProofId(proof.id)
    try {
      const response = await fetch(`/api/invoices/${id}/proofs/${proof.id}/review`, { method: "POST" })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.message || "AI review could not be completed.")
      await getAllInvoiceData()
      setFeedback({ title: "AI review completed", message: "Review the visible details and verify payment in your own account before marking the invoice paid." })
    } catch (error) {
      await getAllInvoiceData()
      setFeedback({ kind: "error", title: "AI review unavailable", message: error instanceof Error ? error.message : "Please inspect the proof manually." })
    } finally { setReviewingProofId(null) }
  }

  if (!isLoaded || !isSignedIn) {
    return <div className="flex h-screen w-full items-center justify-center"><p>Loading...</p></div>
  }

  return (
    <main className="workspace-page">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4 print:hidden">
        <div><Link href="/history" className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Back to invoices</Link><p className="page-eyebrow">View</p><h1 className="page-title">{formatInvoiceNumber(id)}</h1></div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-xl" onClick={() => reactToPrintFn()}><Download className="mr-2 h-4 w-4" />Download</Button>
          <Button className="rounded-xl" onClick={handleSendInvoice} disabled={disabled}><Send className="mr-2 h-4 w-4" />{disabled ? "Sending…" : "Send invoice"}</Button>
        </div>
      </div>
      <Card className="invoice-paper mx-auto w-full max-w-4xl overflow-hidden rounded-3xl border-0 bg-white text-slate-900" ref={contentRef}>
        <CardContent className="p-7 sm:p-12">
          <div className="mb-12 flex flex-wrap items-start justify-between gap-8 border-b border-slate-200 pb-8">
            <div><span className="brand-mark mb-5 print:hidden"><Download className="h-5 w-5" /></span><p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">INVOICE</p><p className="mt-2 text-3xl font-semibold tracking-tight">{formatInvoiceNumber(id)}</p></div>
            <div className="text-right"><p className="text-sm font-semibold">{bankInfo?.account_name}</p><p className="text-sm text-slate-500">{invoice?.created_at ? formatDateString(invoice.created_at) : ""}</p>{invoice?.due_date && <p className="mt-2 text-sm text-slate-500">Due {formatDateString(`${invoice.due_date}T00:00:00`)}</p>}</div>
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
          <div><p className="page-eyebrow">Customer payment page</p><h2 className="text-xl font-medium">Payment follow-up</h2><p className="mt-2 text-sm text-muted-foreground">Review customer-submitted proof and verify funds independently before marking an invoice paid.</p></div>
          <a href={`/pay/${invoice.payment_token}`} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 border border-border px-3 text-sm hover:bg-secondary">Open payment page <ExternalLink className="h-4 w-4" /></a>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <p className="border border-border bg-background p-4 text-sm"><span className="text-muted-foreground">Status</span><br /><strong className="mt-1 inline-block capitalize">{invoice.payment_status === "paid" ? "Paid" : invoice.due_date && new Date(`${invoice.due_date}T23:59:59`).getTime() < Date.now() ? "Payment not received by due date" : invoice.payment_status === "customer_claimed" ? "Customer reported payment" : invoice.payment_status.replace("_", " ")}</strong></p>
          {showLinkActivity && <p className="border border-border bg-background p-4 text-sm"><span className="text-muted-foreground">Payment page activity</span><br /><strong className="mt-1 inline-block">{invoice.payment_link_accessed_at ? `First accessed ${new Date(invoice.payment_link_accessed_at).toLocaleString()}` : "Not accessed yet"}</strong></p>}
        </div>
        {showLinkActivity && invoice.payment_link_accessed_at && <div className="mt-4 border border-border p-4 text-sm"><p>Payment page accessed. Please verify payment before marking the invoice as paid.</p><p className="mt-2 text-xs text-muted-foreground">This records that the payment page opened. Email security tools may open links automatically, so access does not confirm that the customer viewed or paid it.</p></div>}
        {invoice.customer_marked_paid_at && <p className="mt-3 border border-amber-500/40 bg-amber-500/5 p-4 text-sm">Payment marked as completed by customer. Please verify payment.</p>}
        {invoice.payment_link_expires_at && Date.now() > new Date(invoice.payment_link_expires_at).getTime() && <p className="mt-3 border border-amber-500/40 bg-amber-500/5 p-4 text-sm">Payment link expired. Please verify payment if the customer says they paid. The link remains usable.</p>}
        {proofs.length > 0 && <div className="mt-6"><h3 className="text-sm font-medium">Customer payment proof</h3><p className="mt-1 text-xs text-muted-foreground">View files here or download a copy. Verify the transfer independently.</p><p className="mt-2 border border-border bg-background p-3 text-xs leading-5 text-muted-foreground">You can request an optional AI review. Clicking “Review with AI” sends this proof and invoice amount to OpenAI; for India/INR invoices, the payee UPI ID is also compared. OpenAI’s default abuse-monitoring logs may retain content for up to 30 days. The review may be wrong and is not proof of payment. See the <Link href="/legal/privacy" className="underline underline-offset-4">Privacy Notice</Link>.</p><div className="mt-3 divide-y border border-border">{proofs.map((proof) => <div key={proof.id} className="px-4 py-3"><div className="flex flex-wrap items-center justify-between gap-3"><span className="flex items-center gap-2 text-sm"><FileText className="h-4 w-4 text-muted-foreground" />{proof.file_name}<span className="text-xs text-muted-foreground">({(proof.file_size / 1024 / 1024).toFixed(1)} MB)</span></span><span className="flex items-center gap-4"><button type="button" onClick={() => setViewingProof(proof)} className="inline-flex items-center gap-2 text-sm underline underline-offset-4"><Eye className="h-4 w-4" />View</button><a href={`/api/invoices/${id}/proofs/${proof.id}?download=1`} className="inline-flex items-center gap-2 text-sm underline underline-offset-4"><Download className="h-4 w-4" />Download</a><button type="button" onClick={() => void requestProofReview(proof)} disabled={reviewingProofId !== null || proof.ai_review_status === "complete"} className="border border-border px-3 py-2 text-sm hover:bg-secondary disabled:opacity-50">{reviewingProofId === proof.id ? "Reviewing…" : proof.ai_review_status === "complete" ? "Reviewed" : "Review with AI"}</button></span></div><ProofReview proof={proof} /></div>)}</div><p className="mt-3 border border-amber-500/40 bg-amber-500/5 p-4 text-sm">The following is the attached proof of payment by the customer. Please verify payment before marking the invoice as paid.</p></div>}
        <div className="mt-6 flex flex-wrap gap-3 border-t border-border pt-5"><Button disabled={paymentBusy || invoice.payment_status === "paid"} onClick={() => void updatePaymentStatus("paid")}>Mark as paid</Button>{invoice.payment_status === "paid" && <Button variant="outline" disabled={paymentBusy} onClick={() => void updatePaymentStatus("unpaid")}>Mark as unpaid</Button>}</div>
      </section>}
      {viewingProof && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4" role="presentation" onClick={() => setViewingProof(null)}><section role="dialog" aria-modal="true" aria-labelledby="proof-view-title" className="flex h-[90vh] w-full max-w-5xl flex-col border border-border bg-card p-4" onClick={(event) => event.stopPropagation()}><div className="mb-3 flex items-center justify-between gap-4"><h2 id="proof-view-title" className="truncate text-sm font-medium">{viewingProof.file_name}</h2><Button variant="outline" onClick={() => setViewingProof(null)}>Close</Button></div>{viewingProof.content_type.startsWith("image/") ? <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-black"><img src={`/api/invoices/${id}/proofs/${viewingProof.id}`} alt={viewingProof.file_name} className="max-h-full max-w-full object-contain" /></div> : <iframe title={viewingProof.file_name} src={`/api/invoices/${id}/proofs/${viewingProof.id}`} className="min-h-0 flex-1 border-0 bg-white" />}</section></div>}
      <FeedbackDialog feedback={feedback} onClose={() => setFeedback(null)} />
    </main>
  )
}
