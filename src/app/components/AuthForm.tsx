"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, ReceiptText } from "lucide-react";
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
    <main className="mx-auto grid min-h-[calc(100vh-76px)] max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_0.82fr] lg:px-8">
      <aside className="relative hidden min-h-[570px] overflow-hidden rounded-[2rem] bg-[#24263b] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-20 h-72 w-72 rounded-full bg-[#7668dc]/35 blur-3xl" />
        <div className="absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-[#eaa77c]/20 blur-3xl" />
        <div className="relative">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-[#c9c3ff]"><ReceiptText className="h-6 w-6" /></span>
          <p className="mt-10 text-xs font-bold uppercase tracking-[0.17em] text-[#c9c3ff]">Your work, well organized</p>
          <h2 className="mt-4 max-w-md text-4xl font-semibold leading-tight tracking-[-0.045em]">A little more room to focus on the work.</h2>
          <p className="mt-4 max-w-sm text-sm leading-7 text-white/70">Create invoices, keep customer details close, and make billing feel like a smaller part of your day.</p>
        </div>
        <div className="relative space-y-3 text-sm text-white/80">
          {["A clear place for every customer", "Invoices you can preview and send", "A workspace that stays yours"].map((item) => <p key={item} className="flex items-center gap-2.5"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-[#b9e4d1]"><Check className="h-3 w-3" /></span>{item}</p>)}
        </div>
        <p className="relative text-xs text-white/45">Simple tools for independent work.</p>
      </aside>

      <section className="mx-auto w-full max-w-md rounded-[1.75rem] border border-border/80 bg-card p-6 shadow-[0_18px_60px_rgba(40,35,20,0.08)] sm:p-9">
        <p className="page-eyebrow">Your Welp workspace</p>
        <h1 className="text-3xl font-semibold tracking-[-0.04em] text-foreground">{isSignUp ? "Create your account" : "Welcome back"}</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{isSignUp ? "Set up your account and get your billing organized." : "Sign in to pick up where you left off."}</p>
        <form onSubmit={submit} className="mt-7 space-y-5">
          {isSignUp && <div className="space-y-2"><Label htmlFor="name">Name</Label><Input id="name" autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} className="h-11 rounded-xl bg-background" /></div>}
          <div className="space-y-2"><Label htmlFor="email">Email address</Label><Input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="h-11 rounded-xl bg-background" /></div>
          <div className="space-y-2"><div className="flex items-center justify-between"><Label htmlFor="password">Password</Label>{isSignUp && <span className="text-xs text-muted-foreground">At least 8 characters</span>}</div><Input id="password" type="password" autoComplete={isSignUp ? "new-password" : "current-password"} minLength={8} maxLength={128} required value={password} onChange={(event) => setPassword(event.target.value)} className="h-11 rounded-xl bg-background" /></div>
          {error && <p role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}
          <Button className="h-11 w-full rounded-xl" type="submit" disabled={busy}>{busy ? "Please wait…" : isSignUp ? "Create account" : "Sign in"}<ArrowRight className="h-4 w-4" /></Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          {isSignUp ? "Already have an account? " : "New to Welp? "}
          <Link className="font-semibold text-primary hover:underline" href={isSignUp ? "/sign-in" : "/sign-up"}>{isSignUp ? "Sign in" : "Create an account"}</Link>
        </p>
      </section>
    </main>
  );
}
