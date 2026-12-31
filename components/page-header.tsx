import type { ReactNode } from "react"

export function PageHeader({ title, intro, back }: { title: string; intro?: ReactNode; back?: ReactNode }) {
  return (
    <header className="pb-9 pt-10">
      {back && <p className="mb-4 font-sans text-sm">{back}</p>}
      <h1>{title}</h1>
      {intro && <p className="mt-3 max-w-2xl text-lg">{intro}</p>}
    </header>
  )
}
