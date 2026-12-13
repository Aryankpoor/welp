"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import QRCode from "qrcode";
import { Check, Download, FileText, Loader2, Upload } from "lucide-react";

interface PaymentData {
  invoice: { title: string; amount: number; currency: string; createdAt: string | null; status: string; expiresAt: string | null; accessedAt: string | null; proofCount: number; dueDate: string | null };
  upiAvailable: boolean;
  payee: { name: string; upiId: string; currency: string } | null;
}

const money = (value: number, currency: string) => `${currency}${value.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function PublicPaymentPage() {
  const { token } = useParams<{ token: string }>();
  const [data, setData] = useState<PaymentData | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [aiReviewConsent, setAiReviewConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const upiLink = useMemo(() => {
    if (!data?.upiAvailable || !data.payee) return "";
    const query = new URLSearchParams({
      pa: data.payee.upiId,
      pn: data.payee.name,
      am: data.invoice.amount.toFixed(2),
      cu: "INR",
      tn: `Invoice ${data.invoice.title}`.slice(0, 80),
    });
    return `upi://pay?${query.toString()}`;
  }, [data]);

  const refresh = useCallback(async () => {
    const response = await fetch(`/api/public/pay/${token}`, { cache: "no-store" });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message || "Payment page could not be loaded.");
    setData((current) => current
      ? { ...payload, invoice: { ...payload.invoice, proofCount: Math.max(current.invoice.proofCount, payload.invoice.proofCount) } }
      : payload);
  }, [token]);

  useEffect(() => {
    void refresh()
      .then(async () => {
        const response = await fetch(`/api/public/pay/${token}/access`, { method: "POST" });
        if (!response.ok) return;
        const payload = await response.json();
        setData((current) => current ? { ...current, invoice: { ...current.invoice, accessedAt: payload.accessedAt } } : current);
      })
      .catch((reason) => setError(reason instanceof Error ? reason.message : "Payment page could not be loaded."));
  }, [refresh, token]);

  useEffect(() => {
    if (!upiLink) { setQrDataUrl(""); return; }
    void QRCode.toDataURL(upiLink, { errorCorrectionLevel: "M", margin: 2, width: 248, color: { dark: "#111111", light: "#ffffff" } })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, [upiLink]);

  const uploadFiles = async () => {
    if (!data || files.length === 0) return;
    setBusy(true); setError(""); setMessage("");
    try {
      const currentCount = data.invoice.proofCount;
      if (currentCount + files.length > 5) throw new Error("You can attach up to five proof files to this invoice.");
      let uploadedCount = 0;
      for (const file of files) {
        const prepared = await fetch(`/api/public/pay/${token}/proofs/upload-url`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fileName: file.name, contentType: file.type, fileSize: file.size, aiReviewConsent }),
        });
        const upload = await prepared.json();
        if (!prepared.ok) throw new Error(upload.message || "Could not prepare an upload.");
        const uploaded = await fetch(upload.uploadUrl, { method: "PUT", headers: { "Content-Type": upload.contentType }, body: file });
        if (!uploaded.ok) throw new Error(`Could not upload ${file.name}. Check your connection and try again.`);
        const confirmed = await fetch(`/api/public/pay/${token}/proofs/confirm`, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ proofId: upload.proofId }),
        });
        const confirmation = await confirmed.json();
        if (!confirmed.ok) throw new Error(confirmation.message || `Could not confirm ${file.name}.`);
        uploadedCount += 1;
      }
      setFiles([]);
      setData((current) => current ? { ...current, invoice: { ...current.invoice, proofCount: current.invoice.proofCount + uploadedCount } } : current);
      await refresh();
      setMessage("Proof attached. You can now tell the invoice sender you’ve completed the payment.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Upload failed. Please try again.");
      await refresh().catch(() => undefined);
    } finally { setBusy(false); }
  };

  const claimPayment = async () => {
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch(`/api/public/pay/${token}/claim`, { method: "POST" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Could not send your payment claim.");
      await refresh();
      setMessage("Payment marked as completed by customer. The invoice sender will verify the payment.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not send your payment claim."); }
    finally { setBusy(false); }
  };

  if (error && !data) return <main className="min-h-screen bg-background px-5 py-20 text-foreground"><section className="mx-auto max-w-xl border border-border p-8"><p className="page-eyebrow">Welp payment page</p><h1 className="page-title">This payment page isn’t available</h1><p className="mt-4 text-sm text-muted-foreground">{error}</p></section></main>;
  if (!data) return <main className="flex min-h-screen items-center justify-center bg-background text-muted-foreground"><Loader2 className="mr-2 h-4 w-4 animate-spin" />Loading payment details…</main>;

  const isExpired = Boolean(data.invoice.expiresAt && Date.now() > new Date(data.invoice.expiresAt).getTime());
  const alreadyPaid = data.invoice.status === "paid";
  const claimed = data.invoice.status === "customer_claimed";
  const canClaim = !alreadyPaid && !claimed;

  return (
    <main className="min-h-screen bg-background px-4 py-10 text-foreground sm:px-6 sm:py-16">
      <article className="mx-auto max-w-3xl border border-border bg-card">
        <header className="border-b border-border px-6 py-7 sm:px-10">
          <p className="page-eyebrow">Secure invoice payment page</p>
          <h1 className="text-2xl font-light tracking-tight sm:text-3xl">{data.invoice.title}</h1>
          {data.upiAvailable && data.payee && <p className="mt-2 text-sm text-muted-foreground">Payment to {data.payee.name}</p>}
          <p className="mt-6 text-xs uppercase tracking-[0.14em] text-muted-foreground">Amount due</p>
          <p className="mt-1 text-4xl font-light tracking-tight">{money(data.invoice.amount, data.invoice.currency)}</p>
        </header>

        <div className="grid gap-8 px-6 py-8 sm:grid-cols-[1fr_260px] sm:px-10">
          {data.upiAvailable && data.payee ? <section>
            <h2 className="text-lg font-medium">Pay with UPI</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Use the link on your phone or scan the QR code with a UPI app. Confirm the payee and amount inside your payment app before approving.</p>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">Payment is made directly between you and the invoice sender. Welp does not receive or verify the transfer.</p>
            {isExpired && <p className="mt-5 border border-amber-500/40 bg-amber-500/5 p-4 text-sm text-amber-200">The suggested payment-link expiry has passed. The UPI link is still available; please confirm with the invoice sender before paying.</p>}
            {alreadyPaid && <p className="mt-5 border border-emerald-500/40 bg-emerald-500/5 p-4 text-sm">The invoice sender marked this invoice as paid.</p>}
            {claimed && <p className="mt-5 border border-border bg-background p-4 text-sm">Your payment claim was sent. The invoice sender still needs to verify the transfer.</p>}
          </section> : <section>
            <h2 className="text-lg font-medium">Payment proof</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Use the payment instructions in the invoice to make your payment. Then attach a receipt or other proof here so the invoice sender can verify it.</p>
          </section>}

          {data.upiAvailable && data.payee && <aside className="flex flex-col items-center border border-border bg-white p-4 text-slate-900">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em]">Scan to pay</p>
            <p className="mb-3 text-center text-sm font-medium">{data.payee.upiId}</p>
            {qrDataUrl ? <img src={qrDataUrl} alt="UPI payment QR code" width={220} height={220} /> : <div className="flex h-[220px] w-[220px] items-center justify-center text-sm text-slate-500">Preparing QR…</div>}
            <p className="mt-3 text-center text-xs text-slate-600">Verify the payee and amount in your UPI app.</p>
          </aside>}
        </div>

        <section className="border-t border-border px-6 py-8 sm:px-10">
          <div className="flex items-start gap-3"><FileText className="mt-1 h-5 w-5 shrink-0 text-muted-foreground" /><div><h2 className="text-lg font-medium">Payment proof</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">After paying, attach a screenshot or PDF receipt. Don’t upload UPI PINs, passwords, or bank login details. The invoice sender must independently verify the payment.</p></div></div>
          <label className="mt-5 flex min-h-28 cursor-pointer flex-col items-center justify-center border border-dashed border-border bg-background px-4 py-5 text-center hover:border-foreground/50">
            <Upload className="h-5 w-5 text-muted-foreground" />
            <span className="mt-2 text-sm font-medium">Choose proof files</span>
            <span className="mt-1 text-xs text-muted-foreground">JPG, PNG, WEBP, or PDF · up to 10 MB each · maximum 5 files</span>
            <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" multiple className="sr-only" onChange={(event) => setFiles(Array.from(event.target.files ?? []))} />
          </label>
          <div className="mt-4 border border-border bg-background p-4 text-sm leading-6">
            <label className="flex items-start gap-3">
              <input type="checkbox" checked={aiReviewConsent} onChange={(event) => setAiReviewConsent(event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-foreground" />
              <span><strong className="font-medium">Optional AI-assisted review.</strong> If selected, Welp sends this proof file and the invoice amount (and, when applicable, the payee UPI ID) to OpenAI to look for visible payment details and apparent mismatches. OpenAI API data is not used to train models by default; abuse-monitoring logs may retain content for up to 30 days. Welp stores the review result with this proof. The review can be wrong and cannot verify a transfer. Leaving this unchecked uploads the file without AI review. Read the <a className="underline underline-offset-4" href="/legal/privacy" target="_blank" rel="noreferrer">Privacy Notice</a> and <a className="underline underline-offset-4" href="https://developers.openai.com/api/docs/guides/your-data" target="_blank" rel="noreferrer">OpenAI API data controls</a>.</span>
            </label>
          </div>
          {files.length > 0 && <div className="mt-3 space-y-2 text-sm">{files.map((file) => <p key={`${file.name}-${file.size}`} className="flex items-center gap-2 text-muted-foreground"><Check className="h-4 w-4" />{file.name} · {(file.size / 1024 / 1024).toFixed(1)} MB</p>)}</div>}
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={uploadFiles} disabled={!files.length || busy} className="inline-flex min-h-11 items-center gap-2 border border-border px-4 text-sm font-medium hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}{busy ? "Uploading…" : "Upload proof"}</button>
            <button type="button" onClick={claimPayment} disabled={busy || !canClaim || data.invoice.proofCount < 1} className="min-h-11 bg-primary px-4 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50">I’ve completed payment</button>
          </div>
          {data.invoice.proofCount > 0 && <p className="mt-3 text-xs text-muted-foreground">{data.invoice.proofCount} proof {data.invoice.proofCount === 1 ? "file is" : "files are"} attached.</p>}
          {message && <p role="status" className="mt-4 border border-emerald-500/40 bg-emerald-500/5 p-3 text-sm">{message}</p>}
          {error && <p role="alert" className="mt-4 border border-destructive/50 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
        </section>
        {data.invoice.expiresAt && <footer className="border-t border-border px-6 py-4 text-xs text-muted-foreground sm:px-10">Suggested expiry: {new Date(data.invoice.expiresAt).toLocaleString()}</footer>}
      </article>
      <p className="mx-auto mt-5 max-w-3xl text-center text-xs leading-5 text-muted-foreground">Welp is a software tool. It does not hold funds, confirm transfers, or decide whether a proof is genuine.</p>
    </main>
  );
}
