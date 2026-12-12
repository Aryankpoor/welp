"use client"

import Link from "next/link"
import { FilePlus2, ReceiptText, Settings2, Users } from "lucide-react"
import { useCurrentUser } from "@/lib/use-current-user"

const destinations = [
  { href: "/dashboard", label: "Create invoice", description: "Draft a new invoice and review its line items before sending.", icon: FilePlus2 },
  { href: "/history", label: "Invoices", description: "Review invoices you have created and sent to customers.", icon: ReceiptText },
  { href: "/customers", label: "Customers", description: "Add customers and keep their billing details organized.", icon: Users },
  { href: "/settings", label: "Settings", description: "Edit your bank information and account details.", icon: Settings2 },
]

export default function WorkspaceHome() {
  const { isLoaded, isSignedIn, user } = useCurrentUser()

  if (!isLoaded || !isSignedIn) return <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">Loading your workspace…</div>

  return (
    <main className="workspace-page">
      <header className="mb-10 border-b border-border pb-7">
        <p className="page-eyebrow">HOME</p>
        <h1 className="page-title">Good to see you{user?.name ? `, ${user.name}` : ""}.</h1>
        <p className="page-description">Choose where you’d like to pick up.</p>
      </header>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Workspace destinations">
        {destinations.map(({ href, label, description, icon: Icon }, index) => (
          <Link key={href} href={href} className="home-tile group flex min-h-60 flex-col border border-border bg-background p-6 transition-colors hover:border-foreground/50 hover:bg-card focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
            <span className="flex h-10 w-10 items-center justify-center border border-border text-muted-foreground transition-colors group-hover:text-foreground"><Icon className="h-4 w-4" strokeWidth={1.6} /></span>
            <span className="mt-auto pt-10"><span className="text-xs text-muted-foreground">0{index + 1}</span><h2 className="mt-2 text-lg font-medium text-foreground">{label}</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p></span>
          </Link>
        ))}
      </section>
    </main>
  )
}
