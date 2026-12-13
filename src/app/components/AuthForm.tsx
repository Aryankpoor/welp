"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, ReceiptText } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const TERMS_VERSION = "2026-12-13-v2";

export default function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [nationality, setNationality] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [acceptedPolicies, setAcceptedPolicies] = useState(false);
  const [verificationStep, setVerificationStep] = useState(false);
  const isSignUp = mode === "sign-up";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSignUp && !verificationStep && !acceptedPolicies) {
      setError("Please agree to the Terms of Service and acknowledge the Privacy Notice to create an account.");
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (isSignUp && !verificationStep) {
        const emailCheckResponse = await fetch("/api/auth/signup-email-check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const emailCheck = await emailCheckResponse.json();
        if (!emailCheckResponse.ok) {
          setError(emailCheck.message || "We couldn’t check this email. Please try again.");
          return;
        }
        if (emailCheck.exists) {
          setError("An account with this email already exists, please sign in.");
          return;
        }

        const result = await authClient.signUp.email({
          name,
          email,
          password,
          nationality: nationality.trim(),
          termsAcceptedAt: new Date(),
          termsVersion: TERMS_VERSION,
          callbackURL: "/home",
        });
        if (result.error) {
          setError(result.error.message || "We couldn’t create your account. Please try again.");
          return;
        }
        setVerificationStep(true);
        setNotice("If this email is eligible for signup, a verification code will be sent. If you already have an account, sign in instead.");
        return;
      }

      if (isSignUp && verificationStep) {
        const verified = await authClient.emailOtp.verifyEmail({ email, otp: otp.trim() });
        if (verified.error) {
          setError(verified.error.message || "That code could not be verified. Check it and try again.");
          return;
        }
      }

      const result = await authClient.signIn.email({ email, password, callbackURL: "/home" });
      if (result.error) {
        setError(result.error.message || "Authentication failed. Please try again.");
        return;
      }
      router.push("/home");
      router.refresh();
    } catch {
      setError("We couldn’t reach the authentication service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function resendCode() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "email-verification",
      });
      if (result.error) {
        setError(result.error.message || "We couldn’t send a new code. Please try again.");
        return;
      }
      setNotice("A new verification code has been sent.");
    } catch {
      setError("We couldn’t send a new code. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative mx-auto grid min-h-[calc(100vh-72px)] max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_0.82fr] lg:px-8">
      <aside className="auth-aside relative hidden min-h-[570px] overflow-hidden rounded-xl border border-border p-10 text-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="relative">
          <span className="flex h-12 w-12 items-center justify-center rounded-lg border border-border bg-secondary text-foreground"><ReceiptText className="h-6 w-6" /></span>
          <p className="mt-10 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Your work, well organized</p>
          <h2 className="mt-4 max-w-md text-4xl font-semibold leading-tight tracking-[-0.045em]">A little more room to focus on the work.</h2>
          <p className="mt-4 max-w-sm text-sm leading-7 text-muted-foreground">Create invoices, keep customer details close, and make billing feel like a smaller part of your day.</p>
        </div>
        <div className="relative space-y-3 text-sm text-muted-foreground">
          {["A clear place for every customer", "Invoices you can preview and send", "A workspace that stays yours"].map((item) => <p key={item} className="flex items-center gap-2.5"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-secondary text-accent"><Check className="h-3 w-3" /></span>{item}</p>)}
        </div>
        <p className="relative text-xs text-muted-foreground">Simple tools for independent work.</p>
      </aside>

      <section className="mx-auto w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-[0_18px_60px_rgba(0,0,0,0.2)] sm:p-9">
        <p className="page-eyebrow">Your Welp workspace</p>
        <h1 className="text-3xl font-semibold tracking-[-0.04em] text-foreground">
          {verificationStep ? "Check your email" : isSignUp ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {verificationStep
            ? `If this email is eligible for signup, enter the verification code sent to ${email}.`
            : isSignUp
              ? "Set up your account and get your billing organized."
              : "Sign in to pick up where you left off."}
        </p>
        <form onSubmit={submit} className="mt-7 space-y-5">
          {isSignUp && !verificationStep && <>
            <div className="space-y-2"><Label htmlFor="name">Name</Label><Input id="name" autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} className="h-11 rounded-xl bg-background" /></div>
            <div className="space-y-2"><Label htmlFor="nationality">Nationality</Label><Select value={nationality} onValueChange={setNationality} required><SelectTrigger id="nationality" className="h-11 rounded-xl bg-background"><SelectValue placeholder="Select your nationality" /></SelectTrigger><SelectContent><SelectItem key="India" value="India">India</SelectItem><SelectItem key="United States" value="United States">United States</SelectItem><SelectItem key="Canada" value="Canada">Canada</SelectItem><SelectItem key="United Kingdom" value="United Kingdom">United Kingdom</SelectItem><SelectItem key="Australia" value="Australia">Australia</SelectItem><SelectItem key="New Zealand" value="New Zealand">New Zealand</SelectItem><SelectItem key="Singapore" value="Singapore">Singapore</SelectItem><SelectItem key="United Arab Emirates" value="United Arab Emirates">United Arab Emirates</SelectItem><SelectItem key="Japan" value="Japan">Japan</SelectItem><SelectItem key="Germany" value="Germany">Germany</SelectItem><SelectItem key="France" value="France">France</SelectItem><SelectItem key="Italy" value="Italy">Italy</SelectItem><SelectItem key="Spain" value="Spain">Spain</SelectItem><SelectItem key="Netherlands" value="Netherlands">Netherlands</SelectItem><SelectItem key="Ireland" value="Ireland">Ireland</SelectItem><SelectItem key="Switzerland" value="Switzerland">Switzerland</SelectItem><SelectItem key="Sweden" value="Sweden">Sweden</SelectItem><SelectItem key="Norway" value="Norway">Norway</SelectItem><SelectItem key="Denmark" value="Denmark">Denmark</SelectItem><SelectItem key="Finland" value="Finland">Finland</SelectItem><SelectItem key="Poland" value="Poland">Poland</SelectItem><SelectItem key="Portugal" value="Portugal">Portugal</SelectItem><SelectItem key="Brazil" value="Brazil">Brazil</SelectItem><SelectItem key="Mexico" value="Mexico">Mexico</SelectItem><SelectItem key="South Africa" value="South Africa">South Africa</SelectItem><SelectItem key="Nigeria" value="Nigeria">Nigeria</SelectItem><SelectItem key="Kenya" value="Kenya">Kenya</SelectItem><SelectItem key="Indonesia" value="Indonesia">Indonesia</SelectItem><SelectItem key="Malaysia" value="Malaysia">Malaysia</SelectItem><SelectItem key="Thailand" value="Thailand">Thailand</SelectItem><SelectItem key="Philippines" value="Philippines">Philippines</SelectItem><SelectItem key="Bangladesh" value="Bangladesh">Bangladesh</SelectItem><SelectItem key="Nepal" value="Nepal">Nepal</SelectItem><SelectItem key="Sri Lanka" value="Sri Lanka">Sri Lanka</SelectItem><SelectItem key="Pakistan" value="Pakistan">Pakistan</SelectItem><SelectItem key="Turkey" value="Turkey">Turkey</SelectItem></SelectContent></Select><p className="text-xs text-muted-foreground">Select the country that best represents your nationality.</p></div>
          </>}
          {!verificationStep && <>
            <div className="space-y-2"><Label htmlFor="email">Email address</Label><Input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="h-11 rounded-xl bg-background" /></div>
            <div className="space-y-2"><div className="flex items-center justify-between"><Label htmlFor="password">Password</Label>{isSignUp && <span className="text-xs text-muted-foreground">At least 8 characters</span>}</div><Input id="password" type="password" autoComplete={isSignUp ? "new-password" : "current-password"} minLength={8} maxLength={128} required value={password} onChange={(event) => setPassword(event.target.value)} className="h-11 rounded-xl bg-background" /></div>
          </>}
          {verificationStep && <div className="space-y-2"><Label htmlFor="otp">Verification code</Label><Input id="otp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} className="h-11 rounded-xl bg-background tracking-[0.3em]" /></div>}
          {isSignUp && !verificationStep && <label className="flex items-start gap-3 text-xs leading-5 text-muted-foreground"><input type="checkbox" required checked={acceptedPolicies} onChange={(event) => setAcceptedPolicies(event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-foreground" /><span>I agree to the <Link href="/legal/terms" className="text-foreground underline underline-offset-4">Terms of Service</Link> and acknowledge the <Link href="/legal/privacy" className="text-foreground underline underline-offset-4">Privacy Notice</Link> and <Link href="/legal/data-retention" className="text-foreground underline underline-offset-4">Data Retention Policy</Link>.</span></label>}
          {notice && <p role="status" className="rounded-xl border border-border bg-secondary px-3 py-2 text-sm text-muted-foreground">{notice}</p>}
          {error && <p role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}
          <Button className="h-11 w-full rounded-xl" type="submit" disabled={busy}>{busy ? "Please wait…" : verificationStep ? "Verify and continue" : isSignUp ? "Create account" : "Sign in"}<ArrowRight className="h-4 w-4" /></Button>
        </form>
        {verificationStep ? (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
            <button type="button" onClick={resendCode} disabled={busy} className="font-semibold text-primary hover:underline disabled:opacity-50">Resend code</button>
            <Link className="font-semibold text-primary hover:underline" href="/sign-in">Sign in instead</Link>
            <button type="button" onClick={() => { setVerificationStep(false); setOtp(""); setError(""); setNotice(""); }} className="text-muted-foreground hover:text-foreground">Back</button>
          </div>
        ) : (
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {isSignUp ? "Already have an account? " : "New to Welp? "}
            <Link className="font-semibold text-primary hover:underline" href={isSignUp ? "/sign-in" : "/sign-up"}>{isSignUp ? "Sign in" : "Create an account"}</Link>
          </p>
        )}
      </section>
    </main>
  );
}
