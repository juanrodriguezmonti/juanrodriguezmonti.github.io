import type { Metadata } from "next"
import Link from "next/link"
import { DigestNote } from "@/components/digest-note"
import { PageHeader } from "@/components/page-header"
import { getEditions, topics } from "@/lib/digest"
import { formatDate } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Daily Digest | Juan Rodriguez Monti",
  description: "The day's AI research, plus security and technology, with links to every source",
}

export default function DigestPage() {
  return (
    <div className="wrap pb-16">
      <PageHeader title="Daily Digest" intro="AI research, security and technology. The AI digest covers only the day's preprints, papers and investigations, read at the source." />
      {topics.map((topic) => {
        const [latest, ...older] = getEditions(topic)
        return (
          <section key={topic.id} className="row">
            <div>
              <h2 className="text-xl">
                <Link href={`/digest/${topic.id}`} className="hover:text-primary">
                  {topic.name}
                </Link>
              </h2>
              <p className="meta mt-1">{topic.description}</p>
            </div>
            {latest ? (
              <div className="max-w-2xl">
                <p className="meta">
                  <time dateTime={latest.date}>{formatDate(latest.date)}</time>
                </p>
                <h3 className="text-xl">
                  <Link href={`/digest/${topic.id}`} className="link">
                    {latest.title}
                  </Link>
                </h3>
                {latest.summary && <p className="mt-1">{latest.summary}</p>}
                {older.length > 0 && (
                  <p className="mt-3 flex flex-wrap gap-x-5 font-sans text-[0.925rem]">
                    {older.slice(0, 4).map(({ date, href }) => (
                      <Link key={date} href={href} className="link">
                        {formatDate(date)}
                      </Link>
                    ))}
                    <Link href={`/digest/${topic.id}/archive`} className="link">
                      All editions
                    </Link>
                  </p>
                )}
              </div>
            ) : (
              <p className="text-muted-foreground">The first edition is on its way.</p>
            )}
          </section>
        )
      })}
      <div className="max-w-2xl border-t pt-6">
        <DigestNote />
        <p className="meta mt-3">
          <a href="/digest/feed.xml" className="link">
            Digest RSS
          </a>
        </p>
      </div>
    </div>
  )
}
