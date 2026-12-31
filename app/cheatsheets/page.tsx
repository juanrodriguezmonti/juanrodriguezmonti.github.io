import { Metadata } from "next"
import Link from "next/link"
import { PageHeader } from "@/components/page-header"

export const metadata: Metadata = {
  title: "Engineering Cheatsheets | Juan Rodriguez Monti",
  description: "Quick reference guides for software engineers, covering cloud, security, databases, and more",
}

const categories = [
  {
    title: "Cloud Native",
    description: "Kubernetes, Docker, and cloud platform commands",
    href: "/cheatsheets/cloud",
  },
  {
    title: "Security",
    description: "Security best practices, encryption, and authentication",
    href: "/cheatsheets/security",
  },
  {
    title: "Databases",
    description: "SQL, NoSQL, and database management commands",
    href: "/cheatsheets/databases",
  },
  {
    title: "Git & Version Control",
    description: "Git commands and workflow patterns",
    href: "/cheatsheets/git",
  },
  {
    title: "System Design",
    description: "Architecture patterns and design principles",
    href: "/cheatsheets/system-design",
  },
  {
    title: "Networking",
    description: "Network protocols, commands, and troubleshooting",
    href: "/cheatsheets/networking",
  },
  {
    title: "Development",
    description: "Programming languages, frameworks, and tools",
    href: "/cheatsheets/development",
  },
  {
    title: "Terminal",
    description: "Shell commands and productivity tips",
    href: "/cheatsheets/terminal",
  },
]

export default function CheatsheetsPage() {
  return (
    <div className="wrap pb-24">
      <PageHeader
        title="Engineering Cheatsheets"
        intro="Here you'll find my personal collection of technical cheatsheets—quick, practical references I update regularly for myself and my team. Some are basic concepts, others are direct commands, but all are things I find useful and that might help you too."
      />
      <ul className="grid gap-x-10 md:grid-cols-2">
        {categories.map((category) => (
          <li key={category.href} className="group relative border-t py-6">
            <h2 className="text-2xl leading-tight">
              <Link href={category.href} className="after:absolute after:inset-0 group-hover:text-primary">
                {category.title}
              </Link>
            </h2>
            <p className="mt-1 text-muted-foreground">{category.description}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
