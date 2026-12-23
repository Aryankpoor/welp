"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import AdminPasskeySignIn from "@/app/components/AdminPasskeySignIn";

type Results = { rows: Record<string, unknown>[]; truncated: boolean };

export default function SqlConsole() {
  const [query, setQuery] = useState("SELECT country, users FROM welp_reporting.users_by_country ORDER BY users DESC");
  const [result, setResult] = useState<Results | null>(null);
  const [error, setError] = useState("");
  const [reauthenticate, setReauthenticate] = useState(false);
  const [busy, setBusy] = useState(false);
  const columns = Object.keys(result?.rows[0] ?? {});

  async function runQuery() {
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch("/api/admin/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setReauthenticate(response.status === 403);
        setError(payload.error || "The query failed.");
        return;
      }
      setResult(payload);
    } catch {
      setError("Could not reach the reporting console.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <p className="page-description">Run one SELECT against a reporting view. Results are limited to 200 rows.</p>
      <p className="mt-2 text-sm text-muted-foreground">Views: <code>welp_reporting.invoice_overview</code>, <code>welp_reporting.monthly_growth</code>, <code>welp_reporting.users_by_country</code>, <code>welp_reporting.guest_invoice_counts</code>, and <code>welp_reporting.signed_in_invoice_counts</code>.</p>
      <form className="mt-5" onSubmit={event => { event.preventDefault(); void runQuery(); }}>
        <label htmlFor="reporting-query" className="mb-2 block text-sm font-medium">SQL query</label>
        <textarea id="reporting-query" rows={7} maxLength={4000} spellCheck={false} value={query}
          onChange={event => setQuery(event.target.value)} className="w-full resize-y border border-border bg-background p-4 font-mono text-sm" />
        <Button type="submit" disabled={busy || reauthenticate || !query.trim()} className="mt-3">{busy ? "Running…" : "Run query"}</Button>
      </form>
      {error && <p className="mt-4 text-sm" role="alert">{error}</p>}
      {reauthenticate && <AdminPasskeySignIn />}
      {result && (
        <section className="mt-5 overflow-auto" aria-label="Query results">
          <p role="status" className="mb-2 text-sm text-muted-foreground">{result.truncated ? "Showing the first 200 rows." : result.rows.length + " rows returned."}</p>
          {columns.length > 0 && <table className="w-full border border-border text-left text-sm">
            <thead><tr>{columns.map(column => <th scope="col" className="p-3" key={column}>{column}</th>)}</tr></thead>
            <tbody>{result.rows.map((row, index) => <tr key={index} className="border-t border-border">{columns.map(column => <td className="p-3 font-mono" key={column}>{row[column] === null ? "NULL" : String(row[column])}</td>)}</tr>)}</tbody>
          </table>}
        </section>
      )}
    </>
  );
}
