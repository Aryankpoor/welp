"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Github, Menu, Moon, ReceiptText, Sun, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { useWorkspaceMenu } from "@/app/components/WorkspaceMenuContext";
import WorkspaceNavLinks from "@/app/components/WorkspaceNavLinks";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function AppNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const { open: workspaceMenuOpen, setOpen: setWorkspaceMenuOpen } = useWorkspaceMenu();
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const sessionId = session?.session.id;
  const [adminSessionId, setAdminSessionId] = useState<string | null>(null);
  const showAdminLink = Boolean(sessionId && sessionId === adminSessionId);
  const isHome = pathname === "/";
  const isAuthPage = pathname.startsWith("/sign-");
  const showPublicLinks = isHome && !session;

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("welp-theme");
    const nextTheme = savedTheme === "light" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.classList.toggle("light", nextTheme === "light");
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
  }, []);

  useEffect(() => {
    if (!sessionId) {
      setAdminSessionId(null);
      return;
    }

    const controller = new AbortController();
    async function checkAdminAccess() {
      try {
        const response = await fetch("/api/admin/access", { signal: controller.signal });
        const access = response.ok ? await response.json() : null;
        if (!controller.signal.aborted) setAdminSessionId(access?.admin === true ? sessionId! : null);
      } catch {
        if (!controller.signal.aborted) setAdminSessionId(null);
      }
    }

    void checkAdminAccess();
    return () => controller.abort();
  }, [sessionId]);

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    window.localStorage.setItem("welp-theme", nextTheme);
    document.documentElement.classList.toggle("light", nextTheme === "light");
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
  }

  async function signOut() {
    setWorkspaceMenuOpen(false);
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href={session ? "/home" : "/"} className="flex shrink-0 items-center gap-2.5" aria-label="Welp home">
          <span className="brand-mark"><ReceiptText className="h-5 w-5" strokeWidth={2.2} /></span>
          <span className="text-[1.35rem] font-bold tracking-[-0.045em] text-foreground">welp<span className="text-primary">.</span></span>
        </Link>

        {showPublicLinks ? (
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            <a href="#features" className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground">Features</a>
            <a href="#how-it-works" className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground">How it works</a>
            <a href="#about" className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground">About</a>
            <Link href="/documentation" className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground">Documentation</Link>
          </nav>
        ) : <div className="flex-1" />}

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {showPublicLinks && <Link href="/documentation" aria-label="Documentation" title="Documentation" className="public-docs-mobile px-1 py-2 text-xs font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground">Docs</Link>}
          <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} className="h-9 w-9 rounded-full text-muted-foreground hover:text-foreground">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          {showAdminLink && (
            <Button asChild variant="outline" size="sm">
              <Link href="/admin">Admin</Link>
            </Button>
          )}
          {session && <Dialog open={workspaceMenuOpen} onOpenChange={setWorkspaceMenuOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="icon" aria-label={workspaceMenuOpen ? "Close workspace menu" : "Open workspace menu"} aria-expanded={workspaceMenuOpen} aria-controls="mobile-workspace-menu" title={workspaceMenuOpen ? "Close menu" : "Open menu"} className="mobile-menu-trigger h-10 w-10 border-border">
                {workspaceMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
              </Button>
            </DialogTrigger>
            <DialogContent id="mobile-workspace-menu" className="mobile-workspace-dialog">
              <DialogTitle className="sr-only">Workspace navigation</DialogTitle>
              <nav className="mobile-workspace-links" aria-label="Workspace navigation">
                <WorkspaceNavLinks idSuffix="mobile" onNavigate={() => setWorkspaceMenuOpen(false)} />
              </nav>
              <div className="mobile-workspace-footer">
                <a href="https://github.com/Aryankpoor/welp" target="_blank" rel="noreferrer" className="sidebar-link sidebar-link-help"><Github className="h-4 w-4" /><span>Open source on GitHub</span><ArrowUpRight className="ml-auto h-3.5 w-3.5" /></a>
                <Button variant="outline" className="mobile-signout-button w-full" onClick={signOut}>Sign out</Button>
              </div>
            </DialogContent>
          </Dialog>}
          <a
            href="https://github.com/Aryankpoor/welp"
            target="_blank"
            rel="noreferrer"
            aria-label="Welp on GitHub"
            className="header-open-source hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground sm:inline-flex"
          >
            <Github className="h-4 w-4" />
            <span>Open source</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          {isPending ? null : session ? (
            <>
              <span className="workspace-account-name hidden max-w-36 truncate text-sm text-muted-foreground lg:inline">{session.user.name || session.user.email}</span>
              <Button variant="outline" size="sm" onClick={signOut} className="workspace-header-signout">Sign out</Button>
            </>
          ) : !isAuthPage ? (
            <Button asChild size="sm" className="rounded-full px-4">
              <Link href="/sign-up">Get started</Link>
            </Button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
