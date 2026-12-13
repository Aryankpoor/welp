"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { BookOpen, ChevronDown, CircleHelp, Database, FilePlus2, FileText, ReceiptText, Shield, UserRound, Users, WalletCards } from "lucide-react"

const links = [
  { href: "/dashboard", label: "Create invoice", icon: FilePlus2 },
  { href: "/history", label: "Invoices", icon: ReceiptText },
  { href: "/customers", label: "Customers", icon: Users },
]

const guideLinks = [
  ["getting-started", "Getting started"],
  ["customers", "Customers"],
  ["invoices", "Invoices"],
  ["payments", "Payments and UPI"],
  ["proof-and-status", "Payment proof and status"],
  ["logo-and-settings", "Logo and settings"],
  ["privacy", "Privacy and account"],
  ["developer", "Developer reference"],
]

export default function WorkspaceNavLinks({ onNavigate, idSuffix = "desktop" }: { onNavigate?: () => void; idSuffix?: string }) {
  const pathname = usePathname()
  const [documentationOpen, setDocumentationOpen] = useState(false)

  useEffect(() => {
    if (pathname.startsWith("/documentation/") && pathname !== "/documentation/") setDocumentationOpen(true)
  }, [pathname])

  return (
    <>
      <div className="sidebar-label">Workspace</div>
      <nav className="space-y-1" aria-label="Workspace pages">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`)
          const tone = href === "/dashboard" ? "create" : href === "/history" ? "invoices" : "customers"
          return <Link key={href} href={href} onClick={onNavigate} aria-current={active ? "page" : undefined} className={`sidebar-link sidebar-link-${tone} ${active ? "sidebar-link-active" : ""}`}><Icon className="h-4 w-4" strokeWidth={1.7} /><span>{label}</span></Link>
        })}
      </nav>
      <div className="sidebar-settings">
        <p className="sidebar-label">Settings</p>
        <Link href="/settings/profile" onClick={onNavigate} className={`sidebar-link sidebar-link-settings ${pathname.startsWith("/settings/profile") || pathname === "/settings" ? "sidebar-link-active" : ""}`}><UserRound className="h-4 w-4" strokeWidth={1.7} /><span>Profile</span></Link>
        <Link href="/settings/payment-options" onClick={onNavigate} className={`sidebar-link sidebar-link-settings ${pathname.startsWith("/settings/payment-options") ? "sidebar-link-active" : ""}`}><WalletCards className="h-4 w-4" strokeWidth={1.7} /><span>Payment options</span></Link>
      </div>
      <div className="sidebar-guide">
        <p className="sidebar-label">Help Center</p>
        <Link href="/help" onClick={onNavigate} className={`sidebar-link sidebar-link-help ${pathname.startsWith("/help") ? "sidebar-link-active" : ""}`}><CircleHelp className="h-4 w-4" strokeWidth={1.7} /><span>Help Center</span></Link>
      </div>
      <div className="sidebar-docs">
        <div className="sidebar-docs-heading">
          <Link href="/documentation" onClick={() => { setDocumentationOpen((open) => !open); onNavigate?.() }} aria-current={pathname === "/documentation" ? "page" : undefined} className={`sidebar-link sidebar-link-docs ${pathname === "/documentation" ? "sidebar-link-active" : ""}`}><BookOpen className="h-4 w-4" strokeWidth={1.7} /><span>Documentation</span></Link>
          <button type="button" className="sidebar-docs-toggle" onClick={() => setDocumentationOpen((open) => !open)} aria-expanded={documentationOpen} aria-controls={`sidebar-documentation-links-${idSuffix}`} aria-label={`${documentationOpen ? "Collapse" : "Expand"} documentation links`}><ChevronDown className={documentationOpen ? "rotate-180" : ""} size={16} /></button>
        </div>
        <div id={`sidebar-documentation-links-${idSuffix}`} className="sidebar-docs-links" hidden={!documentationOpen}>{guideLinks.map(([slug, label]) => <Link key={slug} href={`/documentation/${slug}`} onClick={onNavigate} className={`sidebar-link sidebar-link-doc-child ${pathname === `/documentation/${slug}` ? "sidebar-link-active" : ""}`}>{label}</Link>)}</div>
      </div>
      <div className="sidebar-legal">
        <p className="sidebar-label">Policies</p>
        <Link href="/legal/terms" onClick={onNavigate} className={`sidebar-link sidebar-link-policy ${pathname === "/legal/terms" ? "sidebar-link-active" : ""}`}><FileText className="h-4 w-4" strokeWidth={1.7} /><span>Terms</span></Link>
        <Link href="/legal/privacy" onClick={onNavigate} className={`sidebar-link sidebar-link-policy ${pathname === "/legal/privacy" ? "sidebar-link-active" : ""}`}><Shield className="h-4 w-4" strokeWidth={1.7} /><span>Privacy</span></Link>
        <Link href="/legal/data-retention" onClick={onNavigate} className={`sidebar-link sidebar-link-policy ${pathname === "/legal/data-retention" ? "sidebar-link-active" : ""}`}><Database className="h-4 w-4" strokeWidth={1.7} /><span>Data retention</span></Link>
      </div>
    </>
  )
}
