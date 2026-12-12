"use client"

import { CheckCircle2, CircleAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export type Feedback = {
  title: string
  message: string
  kind?: "success" | "error"
}

export function FeedbackDialog({
  feedback,
  onClose,
  onOpenChange,
  actionLabel = "Done",
}: {
  feedback: Feedback | null
  onClose: () => void
  onOpenChange?: (open: boolean) => void
  actionLabel?: string
}) {
  const isOpen = Boolean(feedback)
  const isError = feedback?.kind === "error"

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); onOpenChange?.(open) }}>
      <DialogContent className="max-w-sm border-border bg-card p-0 shadow-2xl">
        <DialogHeader className="gap-3 p-6 pb-2 text-left">
          <span className={`flex h-11 w-11 items-center justify-center border ${isError ? "border-destructive/30 text-destructive" : "border-accent/30 text-accent"}`}>
            {isError ? <CircleAlert className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
          </span>
          <DialogTitle className="text-xl font-normal tracking-tight">{feedback?.title}</DialogTitle>
          <DialogDescription className="text-sm leading-6">{feedback?.message}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="border-t border-border p-4">
          <Button className="w-full" onClick={onClose}>{actionLabel}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
