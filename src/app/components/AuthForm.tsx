"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isSignUp = mode === "sign-up";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = isSignUp
        ? await authClient.signUp.email({ name, email, password, callbackURL: "/dashboard" })
        : await authClient.signIn.email({ email, password, callbackURL: "/dashboard" });
      if (result.error) {
        setError(result.error.message || "Authentication failed. Please try again.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("We couldn’t reach the authentication service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <section className="w-full rounded-2xl border bg-white p-8 shadow-sm">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-blue-700">Welp account</p>
        <h1 className="mb-2 text-3xl font-bold">{isSignUp ? "Create your account" : "Welcome back"}</h1>
        <p className="mb-6 text-sm text-gray-600">{isSignUp ? "Start managing customers and invoices." : "Sign in to continue to your workspace."}</p>
        <form onSubmit={submit} className="space-y-4">
          {isSignUp && <div className="space-y-2"><Label htmlFor="name">Name</Label><Input id="name" autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} /></div>}
          <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" type="password" autoComplete={isSignUp ? "new-password" : "current-password"} minLength={8} maxLength={128} required value={password} onChange={(event) => setPassword(event.target.value)} /></div>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <Button className="w-full" type="submit" disabled={busy}>{busy ? "Please wait…" : isSignUp ? "Create account" : "Sign in"}</Button>
        </form>
        <p className="mt-6 text-center text-sm text-gray-600">
          {isSignUp ? "Already have an account? " : "New to Welp? "}
          <Link className="font-medium text-blue-700 hover:underline" href={isSignUp ? "/sign-in" : "/sign-up"}>{isSignUp ? "Sign in" : "Create an account"}</Link>
        </p>
      </section>
    </main>
  );
}
