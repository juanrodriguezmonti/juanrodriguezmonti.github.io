import type { ReactNode } from "react"

export function PageHeader({ title, intro, back }: { title: string; intro?: ReactNode; back?: ReactNode }) {
  return (
    <header className="pb-12 pt-14 sm:pt-20">
      {back && <div className="mb-6 text-base text-primary hover:underline">{back}</div>}
      <h1 className="text-5xl leading-[0.95] sm:text-6xl">{title}</h1>
      {intro && <p className="mt-5 max-w-2xl text-xl leading-relaxed text-muted-foreground">{intro}</p>}
    </header>
  )
}
