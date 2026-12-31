import Link from "next/link"
import { CopyableCommand } from "@/components/copyable-command"
import { PageHeader } from "@/components/page-header"

interface CheatsheetProps {
  title: string
  intro: string
  sections: { title: string; commands: { command: string; description: string }[] }[]
}

export function Cheatsheet({ title, intro, sections }: CheatsheetProps) {
  return (
    <div className="wrap pb-24">
      <PageHeader title={title} intro={intro} back={<Link className="link" href="/cheatsheets">All cheatsheets</Link>} />
      {sections.map((section) => (
        <section key={section.title} className="border-t py-8">
          <h2 className="mb-4 text-xl">{section.title}</h2>
          <ul className="grid gap-x-10 gap-y-6 md:grid-cols-2">
            {section.commands.map((cmd) => (
              <li key={cmd.command} className="min-w-0">
                <CopyableCommand command={cmd.command} />
                <p className="meta mt-1.5">{cmd.description}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
