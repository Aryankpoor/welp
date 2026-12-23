"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export default function AdminPasskeySignIn() {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function signIn() {
    setBusy(true);
    setStatus("");
    try {
      const result = await authClient.signIn.passkey();
      if (!result.error) {
        window.location.assign("/admin");
        return;
      }
      setStatus("Passkey sign-in did not complete.");
    } catch {
      setStatus("Passkey sign-in did not complete.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4">
      <Button type="button" variant="outline" disabled={busy} onClick={() => void signIn()}>Sign in with admin passkey</Button>
      {status && <p className="mt-2 text-sm" role="status">{status}</p>}
    </div>
  );
}
