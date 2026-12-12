"use client"

import { ChangeEvent, useCallback, useEffect, useState } from "react"
import { useCurrentUser } from "@/lib/use-current-user"
import { authClient } from "@/lib/auth-client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import PulsatingButton from "@/components/ui/pulsating-button"
import { FeedbackDialog, type Feedback } from "@/app/components/FeedbackDialog"

interface PaymentInfo {
  account_name: string
  account_information: string
  upi_id: string | null
  currency: string
}

export default function Component() {
  const { isLoaded, isSignedIn, user } = useCurrentUser()
  const isIndian = user?.nationality?.trim().toLowerCase() === "india"
  const [bankInfo, setBankInfo] = useState<PaymentInfo | null>(null)
  const [inputBankInfo, setInputBankInfo] = useState({
    accountName: "",
    accountInformation: "",
    upiId: "",
    currency: "",
  })
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [profileName, setProfileName] = useState("")
  const [profileNationality, setProfileNationality] = useState("")
  const [newEmail, setNewEmail] = useState("")
  const [currentEmailOtp, setCurrentEmailOtp] = useState("")
  const [newEmailOtp, setNewEmailOtp] = useState("")
  const [emailChangeStep, setEmailChangeStep] = useState<"idle" | "current" | "new">("idle")
  const [profileBusy, setProfileBusy] = useState(false)

  const fetchBankInfo = useCallback(async () => {
    try {
      const response = await fetch("/api/bank-info")
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Could not load payment details.")
      const saved: PaymentInfo | undefined = data?.bankInfo?.[0]
      if (saved) {
        setBankInfo(saved)
        setInputBankInfo({
          accountName: saved.account_name || "",
          accountInformation: saved.account_information || "",
          upiId: saved.upi_id || "",
          currency: saved.currency || "",
        })
      }
    } catch (error) {
      console.error(error)
    }
  }, [])

  useEffect(() => {
    if (user) {
      void fetchBankInfo()
      setProfileName(user.name || "")
      setProfileNationality(user.nationality || "")
    }
  }, [user, fetchBankInfo])

  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setProfileBusy(true)
    try {
      const result = await authClient.updateUser({ name: profileName.trim(), nationality: profileNationality })
      if (result.error) throw new Error(result.error.message || "Profile could not be updated.")
      setFeedback({ title: "Profile updated", message: "Your name and nationality have been saved." })
    } catch (error) {
      setFeedback({ kind: "error", title: "Couldn’t update profile", message: error instanceof Error ? error.message : "Please try again." })
    } finally {
      setProfileBusy(false)
    }
  }

  const requestCurrentEmailCode = async () => {
    setProfileBusy(true)
    try {
      const result = await authClient.emailOtp.sendVerificationOtp({ email: user!.email, type: "email-verification" })
      if (result.error) throw new Error(result.error.message || "Could not send a code.")
      setEmailChangeStep("current")
      setFeedback({ title: "Check your current email", message: "We sent a verification code to your current address." })
    } catch (error) {
      setFeedback({ kind: "error", title: "Couldn’t send verification code", message: error instanceof Error ? error.message : "Please try again." })
    } finally {
      setProfileBusy(false)
    }
  }

  const continueEmailChange = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setProfileBusy(true)
    try {
      const result = await authClient.emailOtp.requestEmailChange({ newEmail: newEmail.trim(), otp: currentEmailOtp.trim() })
      if (result.error) throw new Error(result.error.message || "Could not verify your current email.")
      setEmailChangeStep("new")
      setFeedback({ title: "Verify your new email", message: "We sent a code to the new address." })
    } catch (error) {
      setFeedback({ kind: "error", title: "Couldn’t request email change", message: error instanceof Error ? error.message : "Please try again." })
    } finally {
      setProfileBusy(false)
    }
  }

  const finishEmailChange = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setProfileBusy(true)
    try {
      const result = await authClient.emailOtp.changeEmail({ newEmail: newEmail.trim(), otp: newEmailOtp.trim() })
      if (result.error) throw new Error(result.error.message || "Could not verify the new email.")
      setNewEmail("")
      setCurrentEmailOtp("")
      setNewEmailOtp("")
      setEmailChangeStep("idle")
      setFeedback({ title: "Email updated", message: "Your new email address is now on your account." })
    } catch (error) {
      setFeedback({ kind: "error", title: "Couldn’t update email", message: error instanceof Error ? error.message : "Please try again." })
    } finally {
      setProfileBusy(false)
    }
  }

  const handleUpdateBankInfo = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | { target: { name: string; value: string } },
  ) => {
    const { name, value } = event.target
    setInputBankInfo((previous) => ({ ...previous, [name]: value }))
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    try {
      const response = await fetch("/api/bank-info", {
        method: "POST",
        body: JSON.stringify({
          ...inputBankInfo,
          upiId: isIndian ? inputBankInfo.upiId : "",
        }),
        headers: { "Content-Type": "application/json" },
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Your payment details could not be saved.")
      setFeedback({ title: "Payment details saved", message: data.message || "Your details will appear on invoices you create." })
      await fetchBankInfo()
    } catch (error) {
      console.error(error)
      setFeedback({
        kind: "error",
        title: "Couldn’t save payment details",
        message: error instanceof Error ? error.message : "Please try again in a moment.",
      })
    }
  }

  if (!isLoaded || !isSignedIn) return <p>Loading...</p>

  return (
    <main className="workspace-page">
      <header className="mb-8">
        <p className="page-eyebrow">Your workspace</p>
        <h1 className="page-title">Payment details</h1>
        <p className="page-description">Set the payment information that appears on your invoices.</p>
      </header>
      <Card className="surface-panel mb-6 overflow-hidden">
        <CardHeader><CardTitle className="text-xl tracking-tight">Profile</CardTitle><CardDescription>Manage the name, nationality, and email on your Welp account.</CardDescription></CardHeader>
        <CardContent className="grid gap-8 lg:grid-cols-2">
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="profileName">Name</Label><Input id="profileName" value={profileName} onChange={(event) => setProfileName(event.target.value)} required maxLength={120} /></div>
            <div className="space-y-2"><Label htmlFor="profileNationality">Nationality</Label>
              <Select value={profileNationality} onValueChange={setProfileNationality}>
                <SelectTrigger id="profileNationality"><SelectValue placeholder="Select your nationality" /></SelectTrigger>
                <SelectContent>{["India","United States","Canada","United Kingdom","Australia","New Zealand","Singapore","United Arab Emirates","Japan","Germany","France","Italy","Spain","Netherlands","Ireland","Switzerland","Sweden","Norway","Denmark","Finland","Poland","Portugal","Brazil","Mexico","South Africa","Nigeria","Kenya","Indonesia","Malaysia","Thailand","Philippines","Bangladesh","Nepal","Sri Lanka","Pakistan","Turkey"].map((country) => <SelectItem key={country} value={country}>{country}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <PulsatingButton type="submit" disabled={profileBusy} className="rounded-xl">{profileBusy ? "Saving…" : "Save profile"}</PulsatingButton>
          </form>
          <div className="space-y-4">
            <div className="space-y-1"><p className="text-sm font-medium">Current email</p><p className="text-sm text-muted-foreground">{user?.email}</p></div>
            {emailChangeStep === "idle" ? (
              <div className="space-y-3"><Label htmlFor="newEmail">New email address</Label><Input id="newEmail" type="email" autoComplete="email" value={newEmail} onChange={(event) => setNewEmail(event.target.value)} placeholder="you@example.com" /><PulsatingButton type="button" disabled={profileBusy || !newEmail.includes("@")} onClick={requestCurrentEmailCode} className="rounded-xl">{profileBusy ? "Please wait…" : "Change email"}</PulsatingButton></div>
            ) : emailChangeStep === "current" ? (
              <form onSubmit={continueEmailChange} className="space-y-3"><p className="text-sm text-muted-foreground">Enter the code sent to your current email before we send a code to {newEmail}.</p><Label htmlFor="currentEmailOtp">Current email code</Label><Input id="currentEmailOtp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={currentEmailOtp} onChange={(event) => setCurrentEmailOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} /><PulsatingButton type="submit" disabled={profileBusy} className="rounded-xl">{profileBusy ? "Please wait…" : "Verify current email"}</PulsatingButton></form>
            ) : (
              <form onSubmit={finishEmailChange} className="space-y-3"><p className="text-sm text-muted-foreground">Enter the code sent to {newEmail} to finish changing your email.</p><Label htmlFor="newEmailOtp">New email code</Label><Input id="newEmailOtp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={newEmailOtp} onChange={(event) => setNewEmailOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} /><PulsatingButton type="submit" disabled={profileBusy} className="rounded-xl">{profileBusy ? "Please wait…" : "Verify new email"}</PulsatingButton></form>
            )}
          </div>
        </CardContent>
      </Card>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_0.85fr]">
        <Card className="surface-panel overflow-hidden">
          <CardHeader>
            <CardTitle className="text-xl tracking-tight">Payment information</CardTitle>
            <CardDescription>These details are included in invoices you send.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6">
              {bankInfo && (
                <Card className="rounded-xl border-border bg-muted/40 shadow-none">
                  <CardHeader className="pb-3"><CardTitle className="text-base">Currently saved</CardTitle></CardHeader>
                  <CardContent>
                    <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-3 text-sm">
                      <dt className="text-muted-foreground">Account name</dt><dd className="text-right font-medium">{bankInfo.account_name}</dd>
                      {bankInfo.account_information && <><dt className="text-muted-foreground">Account information</dt><dd className="max-w-[18rem] whitespace-pre-wrap text-right font-medium">{bankInfo.account_information}</dd></>}
                      {isIndian && bankInfo.upi_id && <><dt className="text-muted-foreground">UPI ID</dt><dd className="text-right font-medium">{bankInfo.upi_id}</dd></>}
                      <dt className="text-muted-foreground">Currency</dt><dd className="text-right font-medium">{bankInfo.currency}</dd>
                    </dl>
                  </CardContent>
                </Card>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="accountName">Account name</Label>
                  <Input id="accountName" name="accountName" value={inputBankInfo.accountName} onChange={handleUpdateBankInfo} required className="h-11 rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="accountInformation">Account information</Label>
                  <textarea
                    id="accountInformation"
                    name="accountInformation"
                    value={inputBankInfo.accountInformation}
                    onChange={handleUpdateBankInfo}
                    maxLength={4000}
                    rows={5}
                    placeholder="Add the payment details you want customers to see, such as bank name, IFSC, or branch."
                    className="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <p className="text-xs text-muted-foreground">Only include information you want shared with invoice recipients.</p>
                </div>
                {isIndian && (
                  <div className="space-y-2">
                    <Label htmlFor="upiId">UPI ID</Label>
                    <Input id="upiId" name="upiId" value={inputBankInfo.upiId} onChange={handleUpdateBankInfo} placeholder="name@bank" className="h-11 rounded-xl" />
                    <p className="text-xs text-muted-foreground">Welp checks the format, but cannot confirm the UPI ID is active.</p>
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="currency">Currency</Label>
                  <Select name="currency" value={inputBankInfo.currency} onValueChange={(value) => handleUpdateBankInfo({ target: { name: "currency", value } })}>
                    <SelectTrigger id="currency" className="h-11 rounded-xl"><SelectValue placeholder="Select currency" /></SelectTrigger>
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
                  <PulsatingButton type="submit" className="w-full rounded-xl sm:w-auto">Save payment details</PulsatingButton>
                </div>
              </form>
            </div>
          </CardContent>
        </Card>
        <aside className="surface-panel p-6 sm:p-7">
          <p className="page-eyebrow">A small note</p>
          <h2 className="text-lg font-semibold">Ready for the next invoice</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Welp adds these payment details to your invoice preview and invoice email.</p>
          <div className="mt-6 rounded-lg border border-border bg-muted/40 p-5">
            <p className="text-sm font-medium">Your details stay in your workspace</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">Only enter the payment details you want invoice recipients to see.</p>
          </div>
        </aside>
      </div>
      <FeedbackDialog feedback={feedback} onClose={() => setFeedback(null)} />
    </main>
  )
}
