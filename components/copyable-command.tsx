"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"

export function CopyableCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(command)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy: ${command}`}
      className="group flex w-full items-start justify-between gap-3 rounded border bg-card px-3 py-2.5 text-left transition-colors hover:border-primary"
    >
      <code className="min-w-0 whitespace-pre-wrap font-mono text-sm [overflow-wrap:anywhere]">{command}</code>
      {copied ? (
        <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      ) : (
        <Copy className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary" />
      )}
    </button>
  )
}
