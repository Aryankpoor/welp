"use client"

import { createContext, useContext, useMemo, useState, type ReactNode } from "react"

const WorkspaceMenuContext = createContext<{ open: boolean; setOpen: (open: boolean) => void } | null>(null)

export function WorkspaceMenuProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const value = useMemo(() => ({ open, setOpen }), [open])
  return <WorkspaceMenuContext.Provider value={value}>{children}</WorkspaceMenuContext.Provider>
}

export function useWorkspaceMenu() {
  const context = useContext(WorkspaceMenuContext)
  if (!context) throw new Error("useWorkspaceMenu must be used inside WorkspaceMenuProvider")
  return context
}
