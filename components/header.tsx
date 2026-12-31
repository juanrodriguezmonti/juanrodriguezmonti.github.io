"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { site } from "@/lib/site"
import { cn } from "@/lib/utils"

const navigation = [
  { name: "Blog", href: "/", active: (path: string) => path === "/" || path.startsWith("/writings") },
  { name: "Talks", href: "/talks" },
  { name: "Book", href: "/comple-systems-at-scale" },
  { name: "Cheatsheets", href: "/cheatsheets" },
  { name: "About", href: "/about" },
]

export default function Header() {
  const pathname = usePathname()

  return (
    <div className="wrap">
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-b border-foreground pb-4 pt-8">
        <div>
          <Link href="/" className="text-[1.75rem] font-bold leading-tight sm:text-3xl">
            {site.name}
          </Link>
          <p className="font-sans text-[0.95rem] text-muted-foreground">{site.role}</p>
        </div>
        <nav aria-label="Main" className="flex flex-wrap gap-x-5 gap-y-1 font-sans text-[0.95rem]">
          {navigation.map(({ name, href, active }) => {
            const current = active ? active(pathname) : pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                aria-current={current ? "page" : undefined}
                className={cn("py-1 hover:underline", current && "font-bold text-primary")}
              >
                {name}
              </Link>
            )
          })}
        </nav>
      </header>
    </div>
  )
}
