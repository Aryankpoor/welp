"use client"

import React, { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { useCurrentUser } from "@/lib/use-current-user"
import { useRouter } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import SearchableSelect from "@/components/ui/searchable-select"
import { CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Loader2 } from "lucide-react"
import { FeedbackDialog, type Feedback } from "@/app/components/FeedbackDialog"

interface Item {
  id: string
  name: string
  cost: number
  quantity: number
  price: number
}

export default function Dashboard() {
  const { isLoaded, isSignedIn, user } = useCurrentUser()
  const [itemList, setItemList] = useState<Item[]>([])
  const [customer, setCustomer] = useState<string>("")
  const [invoiceTitle, setInvoiceTitle] = useState<string>("")
  const [itemCost, setItemCost] = useState<number>(1)
  const [itemQuantity, setItemQuantity] = useState<number>(1)
  const [itemName, setItemName] = useState<string>("")
  const [customers, setCustomers] = useState([])
  const [bankInfoExists, setBankInfoExists] = useState<boolean>(false)
  const [upiAvailable, setUpiAvailable] = useState(false)
  const [enableUpi, setEnableUpi] = useState(false)
  const [paymentExpiryDays, setPaymentExpiryDays] = useState("7")
  const [dueDate, setDueDate] = useState("")
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const router = useRouter()

  const fetchBankInfo = useCallback(async () => {
    try {
      const response = await fetch("/api/bank-info")
      const data = await response.json()
      if (data?.bankInfo[0]) {
        setBankInfoExists(true)
        setUpiAvailable(user?.nationality?.trim().toLowerCase() === "india" && Boolean(data.bankInfo[0].upi_id) && data.bankInfo[0].currency === "₹")
      }
    } catch (err) {
      console.error(err)
    }
  }, [user])

  const fetchCustomers = useCallback(async () => {
    try {
      const res = await fetch("/api/customers")
      const data = await res.json()
      setCustomers(data.customers)
    } catch (err) {
      console.log(err)
    }
  }, [user])

  useEffect(() => {
    if (user) {
      fetchBankInfo()
      if (bankInfoExists) {
        fetchCustomers()
      }
    }
  }, [fetchCustomers, user, fetchBankInfo, bankInfoExists])

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault()
    if (itemName.trim() && itemCost > 0 && itemQuantity >= 1) {
      setItemList([
        ...itemList,
        {
          id: Math.random().toString(36).substring(2, 9),
          name: itemName,
          cost: itemCost,
          quantity: itemQuantity,
          price: itemCost * itemQuantity,
        },
      ])
    }

    setItemName("")
    setItemCost(0)
    setItemQuantity(0)
  }

  const getTotalAmount = () => {
    return itemList.reduce((total, item) => total + item.price, 0)
  }

  const createInvoice = async () => {
    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer,
          title: invoiceTitle,
          items: itemList,
          total: getTotalAmount(),
          enableUpi,
          paymentExpiryDays,
          dueDate: dueDate || null,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "The invoice could not be created.")
      setFeedback({ title: "Invoice created", message: data.message || "Your invoice is ready to review." })
    } catch (err) {
      console.log(err)
      setFeedback({ kind: "error", title: "Couldn’t create invoice", message: err instanceof Error ? err.message : "Please check your details and try again." })
    }
  }

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    createInvoice()
  }

  if (!isLoaded || !isSignedIn) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <main className="workspace-page">
      <header className="mb-8">
        <p className="page-eyebrow">Your workspace</p>
        <h1 className="page-title">Create an invoice</h1>
        <p className="page-description">Put the details together now. You’ll be able to review everything before sending.</p>
      </header>
      <div className="min-h-[60vh]">
        {!bankInfoExists ? (
          <section className="surface-panel mx-auto max-w-xl p-7 sm:p-10">
            <span className="brand-mark mb-6">✦</span>
            <p className="page-eyebrow">One quick setup</p>
            <h2 className="text-2xl font-semibold tracking-tight">Add your payment details</h2>
            <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">Your bank information appears on invoices so customers know where to send payment. You can update it any time.</p>
            <Button asChild className="mt-6 rounded-xl"><Link href="/settings">Set up bank information</Link></Button>
          </section>
        ) : (
          <section className="surface-panel overflow-hidden">
            <div className="grid lg:grid-cols-[1fr_300px]">
            <CardContent className="p-5 sm:p-8">
              <form className="space-y-7" onSubmit={handleFormSubmit}>
                <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="customer">Customer</Label>
                  {customers.length > 0 ? (
                      <SearchableSelect
                        options={customers}
                        value={customer}
                        onValueChange={(value) => setCustomer(value)}
                        placeholder="Select Customer"
                      />
                  ) : (
                    <p className="text-sm text-destructive">
                      No customers found. Please add a customer.
                    </p>
                  )}
                </div>

                {upiAvailable && (
                  <section className="border border-border bg-background p-5">
                    <label className="flex items-start gap-3">
                      <input type="checkbox" checked={enableUpi} onChange={(event) => setEnableUpi(event.target.checked)} className="mt-1 h-4 w-4 accent-foreground" />
                      <span><span className="block text-sm font-medium">Add a UPI payment link</span><span className="mt-1 block text-xs leading-5 text-muted-foreground">Customers can open a UPI app, scan a QR code, and send payment directly to your UPI ID. Welp does not process or verify the transfer.</span></span>
                    </label>
                    {enableUpi && <div className="mt-4 max-w-xs space-y-2"><Label htmlFor="paymentExpiryDays">Suggested link expiry</Label><select id="paymentExpiryDays" value={paymentExpiryDays} onChange={(event) => setPaymentExpiryDays(event.target.value)} className="h-11 w-full border border-input bg-background px-3 text-sm"><option value="3">3 days</option><option value="7">7 days</option><option value="14">14 days</option><option value="30">30 days</option><option value="90">90 days</option><option value="never">No expiry</option></select><p className="text-xs leading-5 text-muted-foreground">After this date, the link remains usable. The sender can still verify and record a late payment.</p></div>}
                  </section>
                )}

                <div className="space-y-2">
                  <Label htmlFor="title">What’s this invoice for?</Label>
                  <Input
                    id="title"
                    required
                    value={invoiceTitle}
                    onChange={(e) => setInvoiceTitle(e.target.value)}
                    placeholder="e.g. Website redesign"
                    className="h-11 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dueDate">Due date <span className="font-normal text-muted-foreground">(optional)</span></Label>
                  <Input id="dueDate" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} className="h-11 rounded-xl" />
                  <p className="text-xs leading-5 text-muted-foreground">Invoices not marked paid by this date will show as overdue in your history.</p>
                </div>
                </div>

                <div className="space-y-4 rounded-2xl bg-muted/50 p-4 sm:p-5">
                  <div><h3 className="font-semibold">Line items</h3><p className="mt-1 text-sm text-muted-foreground">Add the work or products included in this invoice.</p></div>
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="space-y-2">
                      <Label htmlFor="itemName">Name</Label>
                      <Input
                        id="itemName"
                        value={itemName}
                        onChange={(e) => setItemName(e.target.value)}
                        placeholder="Item name"
                        className="h-11 rounded-xl bg-background"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="itemCost">Cost</Label>
                      <Input
                        id="itemCost"
                        type="number"
                        value={itemCost}
                        onChange={(e) => setItemCost(Number(e.target.value))}
                        placeholder="Cost"
                        className="h-11 rounded-xl bg-background"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="itemQuantity">Quantity</Label>
                      <Input
                        id="itemQuantity"
                        type="number"
                        value={itemQuantity}
                        onChange={(e) => setItemQuantity(Number(e.target.value))}
                        placeholder="Quantity"
                        className="h-11 rounded-xl bg-background"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Price</Label>
                      <Input
                        value={Number(itemCost * itemQuantity).toLocaleString("en-US")}
                        readOnly
                      />
                    </div>
                  </div>
                  <Button type="button" variant="secondary" onClick={handleAddItem} className="rounded-xl">
                    Add line item
                  </Button>
                </div>

                <div className="overflow-hidden rounded-xl border"><Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Cost</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead className="text-right">Price</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {itemList.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.name}</TableCell>
                        <TableCell>{item.cost.toLocaleString("en-US")}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell className="text-right">{item.price.toLocaleString("en-US")}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table></div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-5">
                <p className="text-sm text-muted-foreground">You can review the finished invoice before sending.</p>
                <Button type="submit" className="rounded-xl px-6">
                  Save &amp; preview invoice
                </Button>
                </div>
              </form>
            </CardContent>
            <aside className="border-t bg-muted/40 p-6 lg:border-l lg:border-t-0">
              <p className="page-eyebrow">Invoice summary</p><h2 className="text-lg font-semibold">A quick check</h2>
              <div className="mt-6 space-y-4 text-sm"><div className="flex justify-between gap-3"><span className="text-muted-foreground">Customer</span><span className="max-w-[150px] truncate font-medium">{customer || "Not selected"}</span></div><div className="flex justify-between gap-3"><span className="text-muted-foreground">Line items</span><span className="font-medium">{itemList.length}</span></div><div className="border-t pt-4"><div className="flex items-end justify-between gap-3"><span className="text-muted-foreground">Total</span><span className="text-2xl font-semibold tabular-nums">{getTotalAmount().toLocaleString("en-US")}</span></div></div></div>
              <p className="mt-6 rounded-lg border border-border bg-background p-3 text-xs leading-5 text-muted-foreground">Your saved bank details will be included on the invoice preview.</p>
            </aside>
            </div>
          </section>
        )}
      </div>
      <FeedbackDialog
        feedback={feedback}
        actionLabel={feedback?.kind === "error" ? "Close" : "View invoices"}
        onClose={() => {
          const shouldNavigate = feedback?.kind !== "error"
          setFeedback(null)
          if (shouldNavigate) router.push("/history")
        }}
      />
    </main>
  )
}
