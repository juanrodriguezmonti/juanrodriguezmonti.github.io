"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"
import { useState } from "react"
import { ThemeToggle } from "@/components/theme-toggle"
import { site } from "@/lib/site"
import { cn } from "@/lib/utils"

const navigation = [
  { name: "Writing", href: "/writings" },
  { name: "Speaking", href: "/talks" },
  { name: "Book", href: "/comple-systems-at-scale" },
  { name: "Cheatsheets", href: "/cheatsheets" },
  { name: "About", href: "/about" },
]

export default function Header() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const links = navigation.map((item) => {
    const active = pathname.startsWith(item.href)
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => setOpen(false)}
        aria-current={active ? "page" : undefined}
        className={cn(
          "py-2 underline-offset-8 hover:text-foreground",
          active ? "text-foreground underline decoration-primary decoration-2" : "text-muted-foreground",
        )}
      >
        {item.name}
      </Link>
    )
  })

  return (
    <header className="sticky top-0 z-50 border-b bg-background">
      <div className="wrap flex h-16 items-center justify-between">
        <Link href="/" onClick={() => setOpen(false)} className="font-display text-2xl font-semibold">
          {site.name}
        </Link>
        <div className="flex items-center gap-7">
          <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
            {links}
          </nav>
          <div className="flex items-center">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setOpen(!open)}
              className="-mr-2 p-2 md:hidden"
              aria-label="Menu"
              aria-expanded={open}
            >
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>
      {open && (
        <nav aria-label="Main" className="wrap flex flex-col border-t py-3 text-lg md:hidden">
          {links}
        </nav>
      )}
    </header>
  )
}
