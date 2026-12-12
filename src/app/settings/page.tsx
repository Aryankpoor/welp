'use client'

import { ChangeEvent, useEffect, useState, useCallback } from "react"
import { useCurrentUser } from "@/lib/use-current-user"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import PulsatingButton from "@/components/ui/pulsating-button"
import { FeedbackDialog, type Feedback } from "@/app/components/FeedbackDialog"

export default function Component() {
  const { isLoaded, isSignedIn, user } = useCurrentUser()
  const [bankInfo, setBankInfo] = useState({
    account_name: "",
    account_number: "",
    bank_name: "",
    currency: "",
  })
  const [inputBankInfo, setInputBankInfo] = useState({
    accountName: "",
    accountNumber: "",
    bankName: "",
    currency: "",
  })
  const [feedback, setFeedback] = useState<Feedback | null>(null)

  const fetchBankInfo = useCallback(async () => {
    try {
      const response = await fetch("/api/bank-info")
      const data = await response.json()
      if (data && data.bankInfo && data.bankInfo[0]) {
        setBankInfo(data.bankInfo[0])
      }
    } catch (err) {
      console.error(err)
    }
  }, [user])

  useEffect(() => {
    if (user) {
      fetchBankInfo()
    }
  }, [user, fetchBankInfo])

  const handleUpdateBankInfo = (e: ChangeEvent<HTMLInputElement> | { target: { name: string; value: string } }) => {
    const { name, value } = e.target
    setInputBankInfo((prevState) => ({
      ...prevState,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    try {
      const response = await fetch("/api/bank-info", {
        method: "POST",
        body: JSON.stringify(inputBankInfo),
        headers: {
          "Content-Type": "application/json",
        },
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Your payment details could not be saved.")
      setFeedback({ title: "Payment details saved", message: data.message || "Your details will appear on invoices you create." })
      fetchBankInfo()
    } catch (err) {
      console.error(err)
      setFeedback({ kind: "error", title: "Couldn’t save payment details", message: err instanceof Error ? err.message : "Please try again in a moment." })
    }
  }

  if (!isLoaded || !isSignedIn) {
    return <p>Loading...</p>
  }

  return (
    <main className="workspace-page">
      <header className="mb-8"><p className="page-eyebrow">Your workspace</p><h1 className="page-title">Payment details</h1><p className="page-description">Set the payment information that appears on your invoices.</p></header>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_0.85fr]">
        <Card className="surface-panel overflow-hidden">
        <CardHeader>
          <CardTitle className="text-xl tracking-tight">Bank information</CardTitle>
          <CardDescription>These details are printed on every invoice you create.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6">
            {bankInfo.account_name && (
              <Card className="rounded-xl border-border bg-muted/40 shadow-none">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Currently saved</CardTitle>
                </CardHeader>
                <CardContent>
                  <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-3 text-sm">
                    <dt className="text-muted-foreground">Account name</dt><dd className="text-right font-medium">{bankInfo.account_name}</dd>
                    <dt className="text-muted-foreground">Account number</dt><dd className="text-right font-medium">{bankInfo.account_number}</dd>
                    <dt className="text-muted-foreground">Bank</dt><dd className="text-right font-medium">{bankInfo.bank_name}</dd>
                    <dt className="text-muted-foreground">Currency</dt><dd className="text-right font-medium">{bankInfo.currency}</dd>
                  </dl>
                </CardContent>
              </Card>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="accountName">Account Name</Label>
                <Input
                  id="accountName"
                  name="accountName"
                  value={inputBankInfo.accountName}
                  onChange={handleUpdateBankInfo}
                  required
                  className="h-11 rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="accountNumber">Account Number</Label>
                <Input
                  id="accountNumber"
                  name="accountNumber"
                  type="number"
                  value={inputBankInfo.accountNumber}
                  onChange={handleUpdateBankInfo}
                  required
                  className="h-11 rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bankName">Bank Name</Label>
                <Input
                  id="bankName"
                  name="bankName"
                  value={inputBankInfo.bankName}
                  onChange={handleUpdateBankInfo}
                  required
                  className="h-11 rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <Select name="currency" value={inputBankInfo.currency} onValueChange={(value) => handleUpdateBankInfo({ target: { name: 'currency', value } })}>
                  <SelectTrigger className="h-11 rounded-xl">
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="$">USD</SelectItem>
                    <SelectItem value="€">EUR</SelectItem>
                    <SelectItem value="£">GBP</SelectItem>
                    <SelectItem value="CA$">CAD</SelectItem>
					          <SelectItem value="₹">INR</SelectItem>
                    <SelectItem value="AU$">AUD</SelectItem>
                    <SelectItem value="¥">CNY</SelectItem>
                    <SelectItem value="JP¥">JPY</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end border-t pt-4">
                <PulsatingButton type="submit" className="w-full rounded-xl sm:w-auto">
                  Update Bank Info
                </PulsatingButton>
              </div>
            </form>
          </div>
        </CardContent>
      </Card>
      <aside className="surface-panel p-6 sm:p-7"><p className="page-eyebrow">A small note</p><h2 className="text-lg font-semibold">Ready for the next invoice</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Welp adds these payment details to your invoice preview, alongside the customer and line items you choose.</p><div className="mt-6 rounded-lg border border-border bg-muted/40 p-5"><p className="text-sm font-medium">Your details stay in your workspace</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Only update the account details you want customers to use for payment.</p></div></aside>
      </div>
      <FeedbackDialog feedback={feedback} onClose={() => setFeedback(null)} />
    </main>
  )
}
