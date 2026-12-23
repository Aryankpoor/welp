"use client";

import { useMemo, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import { ArrowLeft, Download, Plus, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Item = { id: string; name: string; unitPrice: string; quantity: string };
const currencies = ["USD", "INR", "GBP", "EUR", "CAD", "AUD", "JPY", "CNY"];
const symbols: Record<string, string> = { USD: "$", INR: "₹", GBP: "£", EUR: "€", CAD: "CA$", AUD: "A$", JPY: "¥", CNY: "CN¥" };
const emptyItem = (): Item => ({ id: crypto.randomUUID(), name: "", unitPrice: "", quantity: "1" });

export default function QuickInvoicePage() {
  const documentRef = useRef<HTMLDivElement>(null);
  const printInvoice = useReactToPrint({ contentRef: documentRef, documentTitle: "Welp guest invoice" });
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [recipientAddress, setRecipientAddress] = useState("");
  const [title, setTitle] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [dueDate, setDueDate] = useState("");
  const [items, setItems] = useState<Item[]>([emptyItem()]);
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const total = useMemo(() => items.reduce((sum, item) => sum + (Number(item.unitPrice) || 0) * (Number(item.quantity) || 0), 0), [items]);
  const readyItems = items.filter((item) => item.name.trim() && Number(item.unitPrice) > 0 && Number.isInteger(Number(item.quantity)) && Number(item.quantity) > 0);

  async function sendJson(url: string, payload: unknown) {
    const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Please try again.");
    return data as { message?: string };
  }

  async function verifySender() {
    setBusy(true); setError(""); setMessage("");
    try { const result = await sendJson("/api/guest-invoices/verify", { email: senderEmail }); setCodeSent(true); setVerifiedEmail(""); setMessage(result.message || "Verification code sent."); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not send a code."); }
    finally { setBusy(false); }
  }

  async function confirmSender() {
    setBusy(true); setError(""); setMessage("");
    try { const result = await sendJson("/api/guest-invoices/verify/confirm", { email: senderEmail, code }); setVerifiedEmail(senderEmail.trim().toLowerCase()); setMessage(result.message || "Source email verified."); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not verify this email."); }
    finally { setBusy(false); }
  }

  function prepareInvoice() {
    setError(""); setMessage("");
    if (!senderName.trim() || !senderEmail.trim() || !recipientName.trim() || !recipientEmail.trim() || !title.trim() || readyItems.length !== items.length || total <= 0) {
      setError("Complete the sender, customer and invoice details. Each item needs a name, positive price and whole-number quantity."); return;
    }
    if (verifiedEmail !== senderEmail.trim().toLowerCase()) { setError("Verify the source email before sending. You can still preview and download the invoice."); }
    setInvoiceNumber(`G-${crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()}`);
    void fetch("/api/guest-invoices/usage", { method: "POST" }).catch(() => {});
  }

  async function sendInvoice() {
    if (!accepted) { setError("Confirm that the recipient is authorized to receive this invoice before sending."); return; }
    setBusy(true); setError(""); setMessage("");
    try {
      const result = await sendJson("/api/guest-invoices/send", {
        invoiceNumber, senderName, senderEmail, recipientName, recipientEmail, recipientAddress,
        title, currency, dueDate: dueDate || null,
        consent: accepted,
        items: readyItems.map((item) => ({ name: item.name, unitPrice: Number(item.unitPrice), quantity: Number(item.quantity) })),
      });
      setMessage(result.message || "Invoice email sent.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "The invoice could not be sent."); }
    finally { setBusy(false); }
  }

  return <main className="workspace-page max-w-5xl">
    <div className="guest-no-print mb-7"><a href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Back to Welp</a></div>
    <header className="guest-no-print mb-8"><p className="page-eyebrow">Free · No account needed</p><h1 className="page-title">Free invoice generator — no sign-up</h1><p className="page-description max-w-3xl">Create a one-time invoice online without an account. Preview it, save it as a PDF, or email it to your customer after verifying your sender email. Welp does not save guest invoices in account history. We keep an anonymous daily count of invoices generated, without invoice details or visitor identifiers.</p></header>

    <section className="guest-no-print surface-panel p-5 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2"><Label htmlFor="guest-sender-name">Your name</Label><Input id="guest-sender-name" maxLength={120} value={senderName} onChange={(event) => setSenderName(event.target.value)} autoComplete="name" required /></div>
        <div className="space-y-2"><Label htmlFor="guest-sender-email">Your email (source)</Label><Input id="guest-sender-email" type="email" maxLength={254} value={senderEmail} onChange={(event) => { setSenderEmail(event.target.value); setVerifiedEmail(""); }} autoComplete="email" required /><p className="text-xs text-muted-foreground">We verify this address and show it to your customer as the reply address.</p></div>
      </div>
      {verifiedEmail !== senderEmail.trim().toLowerCase() && <div className="mt-4 flex flex-col gap-3 border border-border bg-secondary/40 p-4 sm:flex-row sm:items-end">
        {codeSent && <div className="min-w-0 flex-1 space-y-2"><Label htmlFor="guest-code">Email verification code</Label><Input id="guest-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} /></div>}
        <Button type="button" variant={codeSent ? "outline" : "default"} onClick={() => void (codeSent ? confirmSender() : verifySender())} disabled={busy || (codeSent && code.length !== 6)}>{busy ? "Please wait…" : codeSent ? "Verify email" : "Verify source email"}</Button>
        {codeSent && <Button type="button" variant="ghost" onClick={() => void verifySender()} disabled={busy}>Send a new code</Button>}
      </div>}
      {senderEmail.trim() && verifiedEmail === senderEmail.trim().toLowerCase() && <p className="mt-4 border border-emerald-500/30 bg-emerald-500/5 p-3 text-sm text-emerald-400">Source email verified</p>}

      <div className="mt-8 border-t border-border pt-7"><p className="page-eyebrow">Customer</p><div className="mt-4 grid gap-5 sm:grid-cols-2">
        <div className="space-y-2"><Label htmlFor="guest-recipient-name">Customer name</Label><Input id="guest-recipient-name" maxLength={120} value={recipientName} onChange={(event) => setRecipientName(event.target.value)} required /></div>
        <div className="space-y-2"><Label htmlFor="guest-recipient-email">Customer email</Label><Input id="guest-recipient-email" type="email" maxLength={254} value={recipientEmail} onChange={(event) => setRecipientEmail(event.target.value)} required /></div>
        <div className="space-y-2 sm:col-span-2"><Label htmlFor="guest-recipient-address">Billing address (optional)</Label><textarea id="guest-recipient-address" maxLength={500} value={recipientAddress} onChange={(event) => setRecipientAddress(event.target.value)} rows={2} className="flex w-full border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" /></div>
      </div></div>

      <div className="mt-8 border-t border-border pt-7"><p className="page-eyebrow">Invoice details</p><div className="mt-4 grid gap-5 sm:grid-cols-3">
        <div className="space-y-2 sm:col-span-2"><Label htmlFor="guest-title">Invoice title</Label><Input id="guest-title" maxLength={200} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Design services" required /></div>
        <div className="space-y-2"><Label htmlFor="guest-currency">Currency</Label><select id="guest-currency" value={currency} onChange={(event) => setCurrency(event.target.value)} className="flex h-10 w-full border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{currencies.map((value) => <option key={value} value={value}>{value}</option>)}</select></div>
        <div className="space-y-2"><Label htmlFor="guest-due-date">Due date (optional)</Label><Input id="guest-due-date" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} /></div>
      </div>
      <div className="mt-5 space-y-3">{items.map((item, index) => <div key={item.id} className="grid gap-3 border border-border bg-background p-4 sm:grid-cols-[1fr_150px_105px_44px] sm:items-end"><div className="space-y-2"><Label htmlFor={`guest-item-name-${index}`}>Item</Label><Input id={`guest-item-name-${index}`} value={item.name} maxLength={160} onChange={(event) => setItems((current) => current.map((line) => line.id === item.id ? { ...line, name: event.target.value } : line))} required /></div><div className="space-y-2"><Label htmlFor={`guest-item-price-${index}`}>Unit price ({currency})</Label><Input id={`guest-item-price-${index}`} type="number" min="0.01" max="100000000" step="0.01" inputMode="decimal" value={item.unitPrice} onChange={(event) => setItems((current) => current.map((line) => line.id === item.id ? { ...line, unitPrice: event.target.value } : line))} required /></div><div className="space-y-2"><Label htmlFor={`guest-item-qty-${index}`}>Quantity</Label><Input id={`guest-item-qty-${index}`} type="number" min="1" max="10000" step="1" value={item.quantity} onChange={(event) => setItems((current) => current.map((line) => line.id === item.id ? { ...line, quantity: event.target.value } : line))} required /></div><Button type="button" variant="outline" aria-label={`Remove item ${index + 1}`} onClick={() => setItems((current) => current.length > 1 ? current.filter((line) => line.id !== item.id) : current)}><Trash2 className="h-4 w-4" /></Button></div>)}
        <Button type="button" variant="outline" onClick={() => setItems((current) => current.length < 20 ? [...current, emptyItem()] : current)} disabled={items.length >= 20}><Plus className="mr-2 h-4 w-4" />Add item</Button>
      </div>
      <p className="mt-4 text-right text-lg font-semibold">Total · {currency} {total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p></div>
      <label className="mt-6 flex items-start gap-3 border border-border bg-secondary/30 p-4 text-sm leading-6 text-muted-foreground"><input id="guest-consent" type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} className="mt-1 accent-foreground" /><span>I am authorized to send this invoice, and the recipient expects or has a valid reason to receive it. I understand the sender email will be shown in the email, delivery uses Welp’s email provider, and the invoice will not be saved in Welp history.</span></label>
      {error && <p role="alert" className="mt-4 border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}{message && <p role="status" className="mt-4 border border-border bg-secondary p-3 text-sm">{message}</p>}
      <div className="mt-6 flex flex-wrap gap-3"><Button type="button" variant="outline" onClick={prepareInvoice}>Preview invoice</Button><Button type="button" onClick={() => void sendInvoice()} disabled={busy || !accepted || !invoiceNumber || verifiedEmail !== senderEmail.trim().toLowerCase()}><Send className="mr-2 h-4 w-4" />{busy ? "Sending…" : "Send to customer"}</Button></div>
      <p className="mt-4 text-xs leading-5 text-muted-foreground">To reduce misuse, the source email must be verified. Sending is rate limited. Guest invoices do not include saved customer management, stored payment details, UPI, or a Welp payment page.</p>
    </section>

    {invoiceNumber && <section className="mt-8"><div className="guest-no-print mb-3 flex flex-wrap items-center justify-between gap-3"><div><p className="page-eyebrow">One-time invoice preview</p><p className="text-sm text-muted-foreground">Save a copy as PDF or email the same details to your customer.</p></div><Button type="button" variant="outline" onClick={() => printInvoice()}><Download className="mr-2 h-4 w-4" />Download PDF</Button></div>
      <div ref={documentRef} className="guest-invoice-document border border-border bg-white p-6 text-slate-900 shadow-sm sm:p-10">
        <div className="flex items-start justify-between border-b border-slate-200 pb-6"><div><p className="text-xl font-bold tracking-tight">welp.</p><p className="mt-3 text-sm font-medium">{senderName}</p><p className="text-sm text-slate-600">{senderEmail}</p></div><div className="text-right"><p className="text-xs font-semibold tracking-[0.16em] text-slate-500">INVOICE</p><p className="mt-1 text-2xl font-semibold">{invoiceNumber}</p></div></div>
        <div className="grid gap-6 py-7 sm:grid-cols-2"><div><p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Bill to</p><p className="mt-2 font-semibold">{recipientName}</p>{recipientAddress && <p className="mt-1 whitespace-pre-line text-sm text-slate-600">{recipientAddress}</p>}<p className="mt-1 text-sm text-slate-600">{recipientEmail}</p></div><div className="sm:text-right"><p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Invoice</p><p className="mt-2 font-semibold">{title}</p>{dueDate && <p className="mt-1 text-sm text-slate-600">Due {dueDate}</p>}</div></div>
        <table className="w-full border-collapse text-sm"><thead><tr className="border-y border-slate-200 text-left text-xs uppercase tracking-wider text-slate-500"><th className="py-3 pr-3">Description</th><th className="px-2 py-3 text-right">Unit cost</th><th className="px-2 py-3 text-right">Qty</th><th className="py-3 pl-2 text-right">Amount</th></tr></thead><tbody>{readyItems.map((item) => <tr key={item.id} className="border-b border-slate-100"><td className="py-4 pr-3 font-medium">{item.name}</td><td className="px-2 py-4 text-right">{symbols[currency]}{Number(item.unitPrice).toFixed(2)}</td><td className="px-2 py-4 text-right">{item.quantity}</td><td className="py-4 pl-2 text-right font-medium">{symbols[currency]}{(Number(item.unitPrice) * Number(item.quantity)).toFixed(2)}</td></tr>)}</tbody></table>
        <div className="mt-5 flex justify-end border-t border-slate-200 pt-5"><div className="flex min-w-56 justify-between gap-8"><span className="text-sm text-slate-600">Total due</span><strong className="text-xl">{currency} {total.toFixed(2)}</strong></div></div>
        <p className="mt-10 border-t border-slate-200 pt-4 text-xs text-slate-500">Prepared using Welp’s one-time invoice tool. Contact the sender at {senderEmail} with questions.</p>
      </div>
    </section>}
    <p className="guest-no-print mt-7 text-xs leading-5 text-muted-foreground">Guest invoice data is used to render or email this one-time document and is not added to an account or invoice history. Welp stores short-lived, one-way rate-limit identifiers to reduce abuse. Email providers may process and retain message data under their own terms. See the <a className="underline underline-offset-4" href="/legal/privacy">Privacy Notice</a> and <a className="underline underline-offset-4" href="/legal/terms">Terms</a>.</p>
    <section className="guest-no-print mt-10 border-t border-border pt-8" aria-labelledby="guest-faq-heading">
      <h2 id="guest-faq-heading" className="text-xl font-semibold tracking-tight">Frequently asked questions</h2>
      <div className="mt-5 divide-y divide-border rounded-lg border border-border bg-card px-5">
        {[
          ["Can I create an invoice without signing up?", "Yes. Enter your sender details, customer details and line items in the form above. No Welp account is required for a one-time invoice."],
          ["How do I download an invoice as a PDF?", "Complete the invoice details and select Preview invoice. Then select Download PDF and choose Save as PDF in your browser’s print dialog."],
          ["Can I email the invoice to my customer for free?", "Yes. Verify your sender email, preview the invoice, confirm that you are authorized to contact the recipient and select Send to customer. Sending is rate limited to prevent misuse."],
          ["Do I need to verify my email?", "Email verification is required before sending an invoice through Welp, not for previewing or saving a PDF. You still need to enter the sender and customer email fields."],
          ["Are guest invoices saved?", "Guest invoices are not saved to Welp’s account, customer or invoice history. Download your own copy for your records. Email providers may retain message content and delivery metadata under their policies."],
        ].map(([question, answer]) => (
          <div key={question} className="py-4">
            <h3 className="font-medium text-foreground">{question}</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{answer}</p>
          </div>
        ))}
        <div className="py-4">
          <h3 className="font-medium text-foreground">Is Welp open source?</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Yes. Welp’s source code is available on <a className="underline underline-offset-4" href="https://github.com/Aryankpoor/welp">GitHub</a> under the <a className="underline underline-offset-4" href="https://github.com/Aryankpoor/welp/blob/main/LICENSE">AGPL-3.0 license</a>.</p>
        </div>
      </div>
      <p className="mt-5 text-sm leading-6 text-muted-foreground">Need reusable customer records, saved invoice history or payment tracking? <a className="underline underline-offset-4" href="/">Explore Welp’s free invoicing workspace</a>.</p>
    </section>
  </main>;
}
