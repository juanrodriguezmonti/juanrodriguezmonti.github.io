import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArticleBody } from "@/components/article-body"
import { DigestNote } from "@/components/digest-note"
import { getEditions, getTopic, topics } from "@/lib/digest"
import { formatDate } from "@/lib/utils"

interface EditionPageProps {
  params: Promise<{ topic: string; date: string }>
}

export function generateStaticParams() {
  return topics.flatMap((topic) => getEditions(topic).map(({ date }) => ({ topic: topic.id, date })))
}

async function find(params: EditionPageProps["params"]) {
  const { topic: id, date } = await params
  const topic = getTopic(id)
  const editions = topic ? getEditions(topic) : []
  const index = editions.findIndex((edition) => edition.date === date)
  return { edition: editions[index], newer: editions[index - 1], older: editions[index + 1] }
}

export default async function EditionPage({ params }: EditionPageProps) {
  const { edition, newer, older } = await find(params)
  if (!edition) notFound()
  const { topic, date, title, summary, content } = edition
  const sameDay = topics
    .filter(({ id }) => id !== topic.id)
    .flatMap((other) => getEditions(other).filter((candidate) => candidate.date === date))

  return (
    <div className="wrap py-10">
      <article className="max-w-[43rem]">
        <p className="meta">
          <Link href={`/digest/${topic.id}`} className="link">
            {topic.name} Digest
          </Link>
          , <time dateTime={date}>{formatDate(date)}</time>
        </p>
        <h1 className="mt-2">{title}</h1>
        {summary && <p className="mb-6 mt-4 text-xl italic leading-relaxed">{summary}</p>}
        <div className="mb-9 border-y py-3">
          <DigestNote />
        </div>

        <ArticleBody source={content} />

        {sameDay.length > 0 && (
          <section className="mt-14 border-t pt-6">
            <h2 className="mb-2 text-lg">Same day</h2>
            <ul className="space-y-1">
              {sameDay.map((other) => (
                <li key={other.topic.id}>
                  {other.topic.name}:{" "}
                  <Link href={other.href} className="link">
                    {other.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <nav aria-label="Other editions" className="mt-8 flex justify-between gap-6 border-t pt-6">
          {older && (
            <Link href={older.href} className="link">
              {formatDate(older.date)}
            </Link>
          )}
          {newer && (
            <Link href={newer.href} className="link ml-auto">
              {formatDate(newer.date)}
            </Link>
          )}
        </nav>
      </article>
    </div>
  )
}

export async function generateMetadata({ params }: EditionPageProps): Promise<Metadata> {
  const { edition } = await find(params)
  if (!edition) return {}
  const { topic, date, title, summary } = edition
  return {
    title: `${title} | ${topic.name} Digest, ${formatDate(date)}`,
    description: summary,
    openGraph: { title, description: summary, type: "article", publishedTime: date },
  }
}
