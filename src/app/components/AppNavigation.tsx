"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, FilePlus2, Github, Moon, ReceiptText, Settings2, Sun, Users } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

const productLinks = [
  { href: "/dashboard", label: "Create invoice", icon: FilePlus2 },
  { href: "/history", label: "Invoices", icon: ReceiptText },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings2 },
];

function NavLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded-full px-3 py-2 text-sm font-medium transition-colors ${active ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground"}`}
    >
      {label}
    </Link>
  );
}

export default function AppNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const isHome = pathname === "/";
  const isAuthPage = pathname.startsWith("/sign-");
  const showProductLinks = Boolean(session) && !isHome && !isAuthPage;

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("welp-theme");
    const nextTheme = savedTheme === "light" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.classList.toggle("light", nextTheme === "light");
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
  }, []);

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    window.localStorage.setItem("welp-theme", nextTheme);
    document.documentElement.classList.toggle("light", nextTheme === "light");
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
  }

  async function signOut() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Welp home">
          <span className="brand-mark"><ReceiptText className="h-5 w-5" strokeWidth={2.2} /></span>
          <span className="text-[1.35rem] font-bold tracking-[-0.045em] text-foreground">welp<span className="text-primary">.</span></span>
        </Link>

        {isHome ? (
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            <a href="#features" className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground">Features</a>
            <a href="#how-it-works" className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground">How it works</a>
            <a href="#about" className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground">About</a>
          </nav>
        ) : showProductLinks ? (
          <nav className="hidden items-center gap-1 md:flex" aria-label="Workspace navigation">
            {productLinks.map(({ href, label }) => (
              <NavLink key={href} href={href} label={label} active={pathname === href || pathname.startsWith(`${href}/`)} />
            ))}
          </nav>
        ) : <div className="flex-1" />}

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} className="h-9 w-9 rounded-full text-muted-foreground hover:text-foreground">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <a
            href="https://github.com/Aryankpoor/welp"
            target="_blank"
            rel="noreferrer"
            aria-label="Welp on GitHub"
            className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground sm:inline-flex"
          >
            <Github className="h-4 w-4" />
            <span>Open source</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          {isPending ? null : session ? (
            <>
              <span className="hidden max-w-36 truncate text-sm text-muted-foreground lg:inline">{session.user.name || session.user.email}</span>
              <Button variant="outline" size="sm" onClick={signOut}>Sign out</Button>
            </>
          ) : (
            <>
              {!isAuthPage && <Link href="/sign-in" className="hidden rounded-full px-3 py-2 text-sm font-semibold text-foreground transition hover:bg-secondary sm:inline-flex">Sign in</Link>}
              <Button asChild size="sm" className="rounded-full px-4">
                <Link href={isAuthPage ? "/sign-in" : "/sign-up"}>{isAuthPage ? "Sign in" : "Get started"}</Link>
              </Button>
            </>
          )}
        </div>
      </div>

      {showProductLinks && (
        <nav className="flex gap-1 overflow-x-auto border-t border-border/60 px-3 py-2 md:hidden" aria-label="Workspace navigation">
          {productLinks.map(({ href, label }) => (
            <NavLink key={href} href={href} label={label} active={pathname === href || pathname.startsWith(`${href}/`)} />
          ))}
        </nav>
      )}
    </header>
  );
}
