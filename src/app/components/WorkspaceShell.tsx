"use client"

import type { ReactNode } from "react"
import { usePathname } from "next/navigation"
import { authClient } from "@/lib/auth-client"
import RetentionNotice from "@/app/components/RetentionNotice"
import GuideWalkthrough from "@/app/components/GuideWalkthrough"
import WorkspaceNavLinks from "@/app/components/WorkspaceNavLinks"

export default function WorkspaceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { data: session, isPending } = authClient.useSession()

  if (isPending || !session || pathname === "/" || pathname.startsWith("/sign-")) return <>{children}</>

  return (
    <div className="workspace-shell">
      <aside className="workspace-sidebar" aria-label="Workspace navigation">
        <WorkspaceNavLinks idSuffix="desktop" />
      </aside>
      <div className="workspace-main"><RetentionNotice />{children}<GuideWalkthrough /></div>
    </div>
  )
}
