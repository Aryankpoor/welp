"use client"

import { supportAddress } from "@/lib/mail-addresses";

import { ChangeEvent, useCallback, useEffect, useState } from "react"
import { useCurrentUser } from "@/lib/use-current-user"
import { authClient } from "@/lib/auth-client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import PulsatingButton from "@/components/ui/pulsating-button"
import { FeedbackDialog, type Feedback } from "@/app/components/FeedbackDialog"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

interface PaymentInfo {
  account_name: string
  account_information: string
  upi_id: string | null
  currency: string
  show_upi_id_on_invoice: boolean
  invoice_logo_url: string | null
}

export default function SettingsContent({ section }: { section: "profile" | "payment-options" }) {
  const router = useRouter()
  const { isLoaded, isSignedIn, user } = useCurrentUser()
  const isIndian = user?.nationality?.trim().toLowerCase() === "india"
  const [bankInfo, setBankInfo] = useState<PaymentInfo | null>(null)
  const [inputBankInfo, setInputBankInfo] = useState({
    accountName: "",
    accountInformation: "",
    upiId: "",
    currency: "",
    showUpiIdOnInvoice: true,
  })
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [profileName, setProfileName] = useState("")
  const [profileNationality, setProfileNationality] = useState("")
  const [newEmail, setNewEmail] = useState("")
  const [currentEmailOtp, setCurrentEmailOtp] = useState("")
  const [newEmailOtp, setNewEmailOtp] = useState("")
  const [emailChangeStep, setEmailChangeStep] = useState<"idle" | "current" | "new">("idle")
  const [profileBusy, setProfileBusy] = useState(false)
  const [retentionDays, setRetentionDays] = useState("365")
  const [retentionBusy, setRetentionBusy] = useState(false)
  const [exportBusy, setExportBusy] = useState(false)
  const [exportEstimate, setExportEstimate] = useState<number | null>(null)
  const [exportMessage, setExportMessage] = useState("")
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [deleteMessage, setDeleteMessage] = useState("")
  const [invoiceLogoUrl, setInvoiceLogoUrl] = useState("")
  const [invoiceLogoFile, setInvoiceLogoFile] = useState<File | null>(null)
  const [invoiceLogoBusy, setInvoiceLogoBusy] = useState(false)

  const deleteAccount = async () => {
    setDeleteBusy(true)
    setDeleteMessage("")
    try {
      const response = await fetch("/api/privacy/account", { method: "DELETE" })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || "Account deletion could not be completed.")
      try { await authClient.signOut() } catch { /* the session was already removed with the account */ }
      router.replace("/")
      router.refresh()
    } catch (error) {
      setDeleteMessage(error instanceof Error ? error.message : "Account deletion could not be completed. Please contact support.")
      setDeleteBusy(false)
    }
  }

  const fetchBankInfo = useCallback(async () => {
    try {
      const response = await fetch("/api/bank-info")
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Could not load payment details.")
      const saved: PaymentInfo | undefined = data?.bankInfo?.[0]
      if (saved) {
        setInvoiceLogoUrl(saved.invoice_logo_url ? `/api/settings/invoice-logo?v=${Date.now()}` : "")
        setBankInfo(saved)
        setInputBankInfo({
          accountName: saved.account_name || "",
          accountInformation: saved.account_information || "",
          upiId: saved.upi_id || "",
          currency: saved.currency || "",
          showUpiIdOnInvoice: saved.show_upi_id_on_invoice !== false,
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

  useEffect(() => {
    if (!user) return
    fetch("/api/privacy/retention", { cache: "no-store" }).then(async (response) => {
      if (!response.ok) return
      const data = await response.json()
      setRetentionDays(data.retentionDays === null ? "never" : String(data.retentionDays ?? 365))
    }).catch(() => undefined)
    fetch("/api/privacy/export", { cache: "no-store" }).then(async (response) => {
      if (response.ok) setExportEstimate((await response.json()).estimatedSeconds)
    }).catch(() => undefined)
  }, [user])

  const saveRetention = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setRetentionBusy(true)
    try {
      const value = retentionDays === "never" ? null : Number(retentionDays)
      const response = await fetch("/api/privacy/retention", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ retentionDays: value }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Retention setting could not be saved.")
      setFeedback({ title: "Retention setting saved", message: "Your payment proof retention preference has been updated." })
    } catch (error) {
      setFeedback({ kind: "error", title: "Couldn’t save retention setting", message: error instanceof Error ? error.message : "Please try again." })
    } finally { setRetentionBusy(false) }
  }

  const downloadDataExport = async () => {
    setExportBusy(true)
    setExportMessage(exportEstimate ? `Preparing your files. Estimated time: about ${exportEstimate} seconds.` : "Preparing your account export…")
    const startedAt = Date.now()
    try {
      const response = await fetch("/api/privacy/export", { method: "POST" })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || "Export could not be prepared.")
      }
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement("a")
      anchor.href = url
      anchor.download = `welp-data-export-${new Date().toISOString().slice(0, 10)}.zip`
      document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url)
      setExportMessage(`Your export is ready. Preparation took ${Math.max(1, Math.ceil((Date.now() - startedAt) / 1000))} seconds.`)
    } catch (error) {
      setExportMessage(error instanceof Error ? error.message : "Export could not be prepared. Please try again.")
    } finally { setExportBusy(false) }
  }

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
          showUpiIdOnInvoice: isIndian && inputBankInfo.showUpiIdOnInvoice,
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

  const saveInvoiceLogo = async () => {
    if (!invoiceLogoFile) return
    setInvoiceLogoBusy(true)
    try {
      const form = new FormData()
      form.append("file", invoiceLogoFile)
      const savedResponse = await fetch("/api/settings/invoice-logo", { method: "POST", body: form })
      const saved = await savedResponse.json()
      if (!savedResponse.ok) throw new Error(saved.message || "Logo could not be saved.")
      setInvoiceLogoUrl(`/api/settings/invoice-logo?v=${Date.now()}`)
      setInvoiceLogoFile(null)
      setFeedback({ title: "Invoice logo saved", message: "Your logo will appear in the header of new invoice previews and emails." })
    } catch (error) {
      setFeedback({ kind: "error", title: "Couldn’t save invoice logo", message: error instanceof Error ? error.message : "Please try again." })
    } finally { setInvoiceLogoBusy(false) }
  }

  const removeInvoiceLogo = async () => {
    setInvoiceLogoBusy(true)
    try {
      const response = await fetch("/api/settings/invoice-logo", { method: "DELETE" })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || "Logo could not be removed.")
      setInvoiceLogoUrl("")
      setInvoiceLogoFile(null)
      setFeedback({ title: "Invoice logo removed", message: "New invoice documents will use the standard Welp header." })
    } catch (error) {
      setFeedback({ kind: "error", title: "Couldn’t remove invoice logo", message: error instanceof Error ? error.message : "Please try again." })
    } finally { setInvoiceLogoBusy(false) }
  }

  if (!isLoaded || !isSignedIn) return <p>Loading...</p>

  return (
    <main className="workspace-page">
      <header className="mb-8">
        <p className="page-eyebrow">Your workspace</p>
        <h1 className="page-title">{section === "profile" ? "Profile" : "Payment options"}</h1>
        <p className="page-description">{section === "profile" ? "Manage your personal details, privacy, and account data." : "Set the payment information that appears on your invoices."}</p>
      </header>
      {section === "profile" && <>
      <Card className="surface-panel mb-6 overflow-hidden">
        <CardHeader><CardTitle className="text-xl tracking-tight">Privacy and your data</CardTitle><CardDescription>Choose how long uploaded payment proof files stay in Welp and download a copy of your account data.</CardDescription></CardHeader>
        <CardContent className="grid gap-8 lg:grid-cols-2">
          <form onSubmit={saveRetention} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="proofRetention">Payment proof retention</Label>
              <div className="flex flex-wrap items-center gap-3"><Input id="proofRetention" type="number" min={3} max={1825} step={1} disabled={retentionDays === "never"} value={retentionDays === "never" ? "" : retentionDays} onChange={(event) => setRetentionDays(event.target.value)} placeholder="365" className="max-w-40" /><span className="text-sm text-muted-foreground">days</span>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={retentionDays === "never"} onChange={(event) => setRetentionDays(event.target.checked ? "never" : "365")} />No automatic expiry</label>
              </div>
              <p className="text-xs leading-5 text-muted-foreground">Choose 3–1,825 days. New accounts default to 365 days. Expired uploaded proof files are removed from Welp’s active file storage and their Welp records are deleted. Check that your chosen period meets recordkeeping duties that apply to you. Backups and provider logs can have separate retention periods.</p>
            </div>
            <PulsatingButton type="submit" disabled={retentionBusy || (retentionDays !== "never" && (!/^\d+$/.test(retentionDays) || Number(retentionDays) < 3 || Number(retentionDays) > 1825))} className="rounded-xl">{retentionBusy ? "Saving…" : "Save retention setting"}</PulsatingButton>
          </form>
          <div className="space-y-3">
            <div><h3 className="font-medium">Download your data</h3><p className="mt-1 text-sm text-muted-foreground">Get a ZIP containing a readable PDF summary, structured JSON records, and uploaded payment proof files.</p></div>
            <PulsatingButton type="button" disabled={exportBusy} onClick={() => void downloadDataExport()} className="rounded-xl">{exportBusy ? "Preparing export…" : "Download all my data"}</PulsatingButton>
            <p aria-live="polite" className="text-xs leading-5 text-muted-foreground">{exportMessage || (exportEstimate ? `Estimated preparation time: about ${exportEstimate} seconds. The estimate may vary with file size and connection speed.` : "Preparing an estimate…")}</p>
            <div className="border-t pt-3">
              <h3 className="font-medium">Delete your account</h3>
              <p className="mt-1 text-sm text-muted-foreground">Permanently remove your account and its active Welp data. Review exactly what this action does before confirming.</p>
              <AlertDialog>
                <AlertDialogTrigger asChild><Button type="button" variant="destructive" className="mt-3" disabled={deleteBusy}>{deleteBusy ? "Deleting account…" : "Delete account"}</Button></AlertDialogTrigger>
                <AlertDialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Permanently delete your Welp account?</AlertDialogTitle>
                    <AlertDialogDescription>This action cannot be undone. Download your data first if you need a copy.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <div className="space-y-4 text-sm leading-6">
                    <section><h3 className="font-semibold text-foreground">Deleted from Welp’s active database and file storage</h3><ul className="mt-1 list-disc space-y-1 pl-5 text-muted-foreground"><li>Your profile, sign-in credentials, linked authentication records, and sessions.</li><li>Your saved account and payment information, including any UPI ID and custom invoice logo.</li><li>Your customer records, invoices, line items, amounts, due dates, payment statuses, and payment-link activity.</li><li>Payment-proof metadata and uploaded proof files stored in Welp’s private Cloudflare R2 bucket.</li><li>Your proof-retention preference and in-app notifications.</li></ul></section>
                    <section><h3 className="font-semibold text-foreground">What may remain, and for how long</h3><ul className="mt-1 list-disc space-y-1 pl-5 text-muted-foreground"><li>Welp does not currently keep a separate legal archive of account records. No account content is intentionally retained in the active Welp database or R2 storage after successful deletion.</li><li><Link className="underline underline-offset-4 text-foreground" href="https://neon.com/docs/postgres/backup-restore/history-window" target="_blank" rel="noreferrer">Neon change history</Link> may allow an earlier database state to be restored during the project’s configured history window. Neon Free currently allows up to 6 hours; paid-plan settings may allow longer. Any database snapshots created separately may retain their captured data until the snapshot is deleted.</li><li><Link className="underline underline-offset-4 text-foreground" href="https://resend.com/security/gdpr" target="_blank" rel="noreferrer">Resend email and log data</Link> is retained for 30 days on its Free, Pro, and Scale plans. This can include email content and delivery records for messages Welp sent.</li><li><Link className="underline underline-offset-4 text-foreground" href="https://vercel.com/docs/logs/runtime" target="_blank" rel="noreferrer">Vercel runtime logs</Link> are retained according to plan: 1 hour on Hobby, 1 day on Pro, or 3 days on Enterprise; Observability Plus plans allow up to 30 days. <Link className="underline underline-offset-4 text-foreground" href="https://docs.netlify.com/manage/monitoring/logs/" target="_blank" rel="noreferrer">Netlify function logs</Link> are kept for at least 24 hours and up to 7 days depending on plan. Hosting plan settings may change these periods.</li><li>Invoices or messages already delivered to recipients, and copies they downloaded, are outside Welp’s control and are not recalled by account deletion.</li></ul></section>
                    <p className="text-muted-foreground">If a deletion step fails, your account may remain active and some proof files may already have been removed; contact support before retrying if you are unsure. Read the <Link className="underline underline-offset-4 text-foreground" href="/legal/data-retention" target="_blank">Data Retention and Account Deletion policy</Link> and <Link className="underline underline-offset-4 text-foreground" href="/legal/privacy" target="_blank">Privacy Notice</Link>. Questions? Email <a className="underline underline-offset-4 text-foreground" href={`mailto:${supportAddress()}`}>{supportAddress()}</a>.</p>
                  </div>
                  {deleteMessage && <p role="alert" className="text-sm text-destructive">{deleteMessage}</p>}
                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={deleteBusy}>Keep my account</AlertDialogCancel>
                    <AlertDialogAction disabled={deleteBusy} onClick={(event) => { event.preventDefault(); void deleteAccount(); }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{deleteBusy ? "Deleting…" : "Delete permanently"}</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card className="surface-panel mb-6 overflow-hidden">
        <CardHeader><CardTitle className="text-xl tracking-tight">Profile</CardTitle><CardDescription>Manage the name, nationality, and email on your Welp account.</CardDescription></CardHeader>
        <CardContent className="grid gap-8 lg:grid-cols-2">
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="profileName">Name</Label><Input id="profileName" value={profileName} onChange={(event) => setProfileName(event.target.value)} required maxLength={120} /></div>
            <div className="space-y-2"><Label htmlFor="profileNationality">Nationality</Label>
              <Select value={profileNationality} onValueChange={setProfileNationality}>
                <SelectTrigger id="profileNationality"><SelectValue placeholder="Change your nationality" /></SelectTrigger>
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
      </>}
      {section === "payment-options" && <>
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
                      {isIndian && bankInfo.upi_id && <><dt className="text-muted-foreground">Shown on new invoices</dt><dd className="text-right font-medium">{bankInfo.show_upi_id_on_invoice ? "Yes" : "No"}</dd></>}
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
                    <label className="flex items-start gap-3 pt-2 text-sm"><input type="checkbox" checked={inputBankInfo.showUpiIdOnInvoice} onChange={(event) => setInputBankInfo((previous) => ({ ...previous, showUpiIdOnInvoice: event.target.checked }))} className="mt-0.5" /><span><span className="font-medium">Show my UPI ID on new invoice documents</span><span className="mt-1 block text-xs leading-5 text-muted-foreground">This controls the invoice preview and downloaded invoice. The invoice email keeps your UPI ID private, and the UPI payment page still shows it with the payment QR.</span></span></label>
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
      <Card className="surface-panel mt-6 overflow-hidden">
        <CardHeader><CardTitle className="text-xl tracking-tight">Custom invoice logo</CardTitle><CardDescription>Add a logo to the invoice header. It appears on invoice previews, downloads, and emailed invoices.</CardDescription></CardHeader>
        <CardContent className="grid gap-6 sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="space-y-3">
            <Label htmlFor="invoice-logo">Choose an image</Label>
            <Input id="invoice-logo" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/x-icon,image/vnd.microsoft.icon" onChange={(event) => setInvoiceLogoFile(event.target.files?.[0] ?? null)} />
            <p className="text-xs leading-5 text-muted-foreground">PNG, JPEG, WebP, GIF, or ICO. Maximum 3 MB. Uploads go to your private storage and are only displayed on invoices.</p>
            <div className="flex flex-wrap gap-3"><Button type="button" disabled={!invoiceLogoFile || invoiceLogoBusy} onClick={() => void saveInvoiceLogo()}>{invoiceLogoBusy ? "Saving…" : "Save logo"}</Button>{invoiceLogoUrl && <Button type="button" variant="outline" disabled={invoiceLogoBusy} onClick={() => void removeInvoiceLogo()}>Remove logo</Button>}</div>
          </div>
          <div className="flex min-h-24 min-w-40 items-center justify-center border border-dashed border-border bg-background p-4">{invoiceLogoUrl ? <img src={invoiceLogoUrl} alt="Current invoice logo" className="max-h-20 max-w-48 object-contain" /> : <span className="text-xs text-muted-foreground">Logo preview</span>}</div>
        </CardContent>
      </Card>
      </>}
      <FeedbackDialog feedback={feedback} onClose={() => setFeedback(null)} />
    </main>
  )
}
