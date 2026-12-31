import Link from "next/link"
import { DigestBody } from "@/components/digest-body"
import { DigestNote } from "@/components/digest-note"
import { getEditions, topics, type Edition } from "@/lib/digest"
import { formatDate } from "@/lib/utils"

const RECENT = 14

/** One digest edition, with the previous ones on the side */
export function EditionView({ edition }: { edition: Edition }) {
  const { topic, date, title, summary, content } = edition
  const editions = getEditions(topic)
  const isLatest = editions[0].date === date
  const sameDay = topics
    .filter(({ id }) => id !== topic.id)
    .flatMap((other) => getEditions(other).filter((candidate) => candidate.date === date))

  return (
    <div className="with-sidebar">
      <div className="min-w-0">
        <nav aria-label="Digests" className="digest-tabs">
          {topics.map(({ id, name }) => (
            <Link key={id} href={`/digest/${id}`} aria-current={id === topic.id ? "true" : undefined}>
              {name}
            </Link>
          ))}
        </nav>
        <p className="meta">
          <Link href={`/digest/${topic.id}`} className="link">
            {topic.name} Digest
          </Link>
          , <time dateTime={date}>{formatDate(date)}</time>
          {!isLatest && (
            <>
              .{" "}
              <Link href={`/digest/${topic.id}`} className="link">
                Read the latest edition
              </Link>
            </>
          )}
        </p>
        <h1 className="mt-2">{title}</h1>
        {summary && <p className="mb-6 mt-4 text-xl italic leading-relaxed">{summary}</p>}
        <div className="mb-8">
          <DigestNote />
        </div>
        <DigestBody source={content} />
      </div>

      <aside className="space-y-9 font-sans text-[0.925rem] leading-normal">
        <nav aria-label={`${topic.name} editions`}>
          <h2 className="mb-3 border-b pb-1.5 text-base">{topic.name} editions</h2>
          <ul className="space-y-3">
            {editions.slice(0, RECENT).map((other) => (
              <li key={other.date}>
                <span className="block text-muted-foreground">{formatDate(other.date)}</span>
                {other.date === date ? (
                  <span aria-current="page">{other.title}</span>
                ) : (
                  <Link href={other.href} className="link">
                    {other.title}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-3">
            <Link href={`/digest/${topic.id}/archive`} className="link">
              Full archive ({editions.length})
            </Link>
          </p>
        </nav>

        {sameDay.length > 0 && (
          <section>
            <h2 className="mb-3 border-b pb-1.5 text-base">Same day</h2>
            <ul className="space-y-3">
              {sameDay.map((other) => (
                <li key={other.topic.id}>
                  <span className="block text-muted-foreground">{other.topic.name}</span>
                  <Link href={other.href} className="link">
                    {other.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </aside>
    </div>
  )
}
