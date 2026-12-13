"use client"

import Link from "next/link"
import type { ReactNode } from "react"
import { usePathname } from "next/navigation"
import { FilePlus2, ReceiptText, Users, Shield, FileText, Database, UserRound, WalletCards } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import RetentionNotice from "@/app/components/RetentionNotice"

const links = [
  { href: "/dashboard", label: "Create invoice", icon: FilePlus2 },
  { href: "/history", label: "Invoices", icon: ReceiptText },
  { href: "/customers", label: "Customers", icon: Users },
]

export default function WorkspaceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { data: session, isPending } = authClient.useSession()

  if (isPending || !session || pathname === "/" || pathname.startsWith("/sign-")) return <>{children}</>

  return (
    <div className="workspace-shell">
      <aside className="workspace-sidebar" aria-label="Workspace navigation">
        <div className="sidebar-label">Workspace</div>
        <nav className="space-y-1">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`)
            return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`sidebar-link ${active ? "sidebar-link-active" : ""}`}><Icon className="h-4 w-4" strokeWidth={1.7} /><span>{label}</span></Link>
          })}
        </nav>
        <div className="sidebar-settings">
          <p className="sidebar-label">Settings</p>
          <Link href="/settings/profile" className={`sidebar-link ${pathname.startsWith("/settings/profile") || pathname === "/settings" ? "sidebar-link-active" : ""}`}><UserRound className="h-4 w-4" strokeWidth={1.7} /><span>Profile</span></Link>
          <Link href="/settings/payment-options" className={`sidebar-link ${pathname.startsWith("/settings/payment-options") ? "sidebar-link-active" : ""}`}><WalletCards className="h-4 w-4" strokeWidth={1.7} /><span>Payment options</span></Link>
        </div>
        <div className="sidebar-legal">
          <p className="sidebar-label">Policies</p>
          <Link href="/legal/terms" className={`sidebar-link ${pathname === "/legal/terms" ? "sidebar-link-active" : ""}`}><FileText className="h-4 w-4" strokeWidth={1.7} /><span>Terms</span></Link>
          <Link href="/legal/privacy" className={`sidebar-link ${pathname === "/legal/privacy" ? "sidebar-link-active" : ""}`}><Shield className="h-4 w-4" strokeWidth={1.7} /><span>Privacy</span></Link>
          <Link href="/legal/data-retention" className={`sidebar-link ${pathname === "/legal/data-retention" ? "sidebar-link-active" : ""}`}><Database className="h-4 w-4" strokeWidth={1.7} /><span>Data retention</span></Link>
        </div>
      </aside>
      <div className="workspace-main"><RetentionNotice />{children}</div>
    </div>
  )
}
