"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function ContactDialog() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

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
      setStatus("Message sent. We’ll reply to the email address you provided.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Your message could not be sent. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => { setOpen(nextOpen); if (!nextOpen) setStatus(""); }}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-1.5 px-2 text-muted-foreground hover:text-foreground sm:px-3" aria-label="Contact Welp" title="Contact Welp">
          <Mail className="h-4 w-4" /><span className="hidden sm:inline">Contact us</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Contact Welp</DialogTitle>
          <DialogDescription>Send us a question or feedback. We’ll reply to the email address you provide.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2"><Label htmlFor="contact-name">Name</Label><Input id="contact-name" name="name" autoComplete="name" maxLength={120} required /></div>
          <div className="space-y-2"><Label htmlFor="contact-email">Email address</Label><Input id="contact-email" name="email" type="email" autoComplete="email" maxLength={254} required /></div>
          <div className="space-y-2"><Label htmlFor="contact-message">How can we help?</Label><Textarea id="contact-message" name="message" rows={6} maxLength={5000} required placeholder="Write your question or feedback…" /></div>
          <div className="absolute -left-[10000px]" aria-hidden="true"><Label htmlFor="contact-website">Leave this field empty</Label><Input id="contact-website" name="website" tabIndex={-1} autoComplete="off" /></div>
          <p className="min-h-5 text-sm text-muted-foreground" aria-live="polite">{status}</p>
          <DialogFooter><Button type="submit" disabled={busy}>{busy ? "Sending…" : "Send message"}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
