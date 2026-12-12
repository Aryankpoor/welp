"use client"

import React, { useRef, useEffect, useCallback, useState } from "react"
import { useReactToPrint } from "react-to-print"
import InvoiceTable from "@/app/components/InvoiceTable"
import { useCurrentUser } from "@/lib/use-current-user"
import { useParams, useSearchParams } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Download, Send } from "lucide-react"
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
      <FeedbackDialog feedback={feedback} onClose={() => setFeedback(null)} />
    </main>
  )
}
