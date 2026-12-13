"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Notice = { id: string; message: string; kind: string; read_at: string | null };

export default function RetentionNotice() {
  const [notices, setNotices] = useState<Notice[]>([]);
  useEffect(() => {
    let active = true;
    fetch("/api/privacy/retention", { cache: "no-store" })
      .then(async (response) => response.ok ? response.json() : null)
      .then((data) => { if (active && data) setNotices((data.notifications || []).filter((item: Notice) => !item.read_at)); })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const dismiss = async (id: string) => {
    setNotices((items) => items.filter((item) => item.id !== id));
    await fetch("/api/privacy/notifications/read", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: [id] }),
    }).catch(() => undefined);
  };

  if (!notices.length) return null;
  return <section aria-label="Account notices" className="mb-6 space-y-2">
    {notices.map((notice) => <div key={notice.id} role="status" className="flex flex-wrap items-center justify-between gap-3 border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm">
      <p>{notice.message} {notice.kind === "proofs_expiring" && <Link className="underline underline-offset-4" href="/settings">Review retention settings</Link>}</p>
      <button type="button" className="shrink-0 underline underline-offset-4" onClick={() => void dismiss(notice.id)}>Dismiss</button>
    </div>)}
  </section>;
}
