"use client";

import { supportAddress } from "@/lib/mail-addresses";

import { useState } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function ContactForm() {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setStatus("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          message: formData.get("message"),
          website: formData.get("website"),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Your message could not be sent. Please try again.");
      form.reset();
      setSent(true);
      setStatus("Message sent. We’ll reply to the email address you provided.");
    } catch (error) {
      setSent(false);
      setStatus(error instanceof Error ? error.message : "Your message could not be sent. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label htmlFor="contact-name">Your name</Label><Input id="contact-name" name="name" autoComplete="name" maxLength={120} required /></div>
        <div className="space-y-2"><Label htmlFor="contact-email">Email address for our reply</Label><Input id="contact-email" name="email" type="email" autoComplete="email" maxLength={254} required /></div>
      </div>
      <div className="space-y-2"><Label htmlFor="contact-message">How can we help?</Label><Textarea id="contact-message" name="message" rows={6} maxLength={5000} required placeholder="Describe your question or feedback…" /></div>
      <div className="absolute -left-[10000px]" aria-hidden="true"><Label htmlFor="contact-website">Leave this field empty</Label><Input id="contact-website" name="website" tabIndex={-1} autoComplete="off" /></div>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={busy}><Mail className="mr-2 h-4 w-4" />{busy ? "Sending message…" : sent ? "Send another message" : "Send support message"}</Button>
        <p className={`text-sm ${sent ? "text-emerald-400" : "text-muted-foreground"}`} aria-live="polite">{status}</p>
      </div>
    </form>
    <aside className="border border-border bg-background p-5">
      <p className="text-sm font-semibold">Prefer email?</p>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">Write to Welp support directly. We’ll reply to the address you contact us from.</p>
      <a className="mt-4 inline-block break-all text-sm font-medium underline underline-offset-4" href={`mailto:${supportAddress()}`}>{supportAddress()}</a>
    </aside>
  </div>;
}
