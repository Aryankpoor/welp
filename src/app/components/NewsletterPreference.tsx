"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export default function NewsletterPreference() {
  const [available, setAvailable] = useState<boolean | null>(null);
  const [subscribed, setSubscribed] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/newsletter", { signal: controller.signal });
        const data = await response.json();
        if (controller.signal.aborted) return;
        if (!response.ok) throw new Error(data.error);
        setAvailable(data.available);
        if (data.available) setSubscribed(data.subscribed);
        if (new URLSearchParams(window.location.search).get("newsletter") === "retry") {
          setMessage("Your signup choice could not be confirmed. You can set your preference here.");
        }
      } catch (error) {
        if (!controller.signal.aborted) setMessage(error instanceof Error ? error.message : "Could not load your preference.");
      }
    }
    void load();
    return () => controller.abort();
  }, []);

  async function changePreference() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscribed: !subscribed }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setSubscribed(data.subscribed);
      setMessage(data.subscribed ? "You’re subscribed." : "You’re unsubscribed.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save your preference.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="newsletter" className="surface-panel p-6 sm:col-span-2 sm:p-8">
      <h2 className="text-xl font-semibold">This Month on Welp</h2>
      <p className="mt-2 text-sm text-muted-foreground">Get a monthly email about new features and product changes. Your choice applies to the newsletter. Welp still sends account and service emails when needed.</p>
      {available === false && <p className="mt-3 text-sm text-muted-foreground">Subscriptions are currently unavailable.</p>}
      {subscribed !== null && <Button className="mt-4" type="button" variant="outline" disabled={busy} onClick={() => void changePreference()}>{subscribed ? "Unsubscribe" : "Subscribe"}</Button>}
      {message && <p className="mt-2 text-sm" role="status">{message}</p>}
    </section>
  );
}
