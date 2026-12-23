"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export default function EnrollPasskey() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function enroll() {
    setBusy(true);
    setMessage("");
    try {
      const result = await authClient.passkey.addPasskey({
        authenticatorAttachment: undefined,
      });
      if (result.error) {
        setMessage("Passkey enrollment did not complete. Try again.");
        return;
      }
      setMessage("Passkey added.");
      router.refresh();
    } catch {
      setMessage("Passkey enrollment did not complete. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4">
      <Button type="button" disabled={busy} onClick={() => void enroll()}>Add passkey</Button>
      <p className="mt-3" role="status">{message}</p>
    </div>
  );
}
