import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/page-header"
import { getEditions, getTopic, topics, type Edition } from "@/lib/digest"
import { formatDate } from "@/lib/utils"

interface ArchivePageProps {
  params: Promise<{ topic: string }>
}

export function generateStaticParams() {
  return topics.map(({ id }) => ({ topic: id }))
}

export default async function ArchivePage({ params }: ArchivePageProps) {
  const topic = getTopic((await params).topic)
  if (!topic) notFound()

  const months = new Map<string, Edition[]>()
  for (const edition of getEditions(topic)) {
    const month = edition.date.slice(0, 7)
    months.set(month, [...(months.get(month) ?? []), edition])
  }

  return (
    <div className="wrap pb-16">
      <PageHeader
        title={`${topic.name} Digest: all editions`}
        intro={topic.description}
        back={
          <Link href={`/digest/${topic.id}`} className="link">
            Latest edition
          </Link>
        }
      />
      {[...months].map(([month, editions]) => (
        <section key={month} className="row">
          <h2 className="text-lg">{formatDate(month)}</h2>
          <ul className="max-w-2xl space-y-5">
            {editions.map(({ date, href, title, summary }) => (
              <li key={date}>
                <time dateTime={date} className="meta block">
                  {formatDate(date)}
                </time>
                <Link href={href} className="link">
                  {title}
                </Link>
                {summary && <p>{summary}</p>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

export async function generateMetadata({ params }: ArchivePageProps): Promise<Metadata> {
  const topic = getTopic((await params).topic)
  return topic
    ? { title: `${topic.name} Digest archive | Juan Rodriguez Monti`, description: topic.description }
    : {}
}
