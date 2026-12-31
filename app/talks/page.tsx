import { getTalks } from "@/lib/talks"
import { PageHeader } from "@/components/page-header"
import { formatDate } from "@/lib/utils"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Speaking | Juan Rodriguez Monti",
  description: "Conference talks and presentations on Python, engineering leadership and cloud architecture",
}

export default async function TalksPage() {
  const talks = await getTalks()

  return (
    <div className="wrap pb-24">
      <PageHeader
        title="Speaking"
        intro="Conference talks, workshops, and presentations about Python development, engineering leadership, and building scalable systems."
      />
      {talks.map((talk) => (
        <article key={talk.id} className="row">
          <div className="row-label">
            <p className="font-medium text-foreground">{talk.event}</p>
            <time dateTime={talk.date}>{formatDate(talk.date)}</time>
            {talk.location && <p>{talk.location}</p>}
          </div>
          <div className="max-w-2xl">
            <h2 className="text-2xl leading-tight sm:text-[1.75rem]">{talk.title}</h2>
            <p className="mt-3 whitespace-pre-line">{talk.description}</p>
            {(talk.video || talk.slides) && (
              <p className="mt-4 flex gap-7">
                {talk.video && (
                  <a href={talk.video} className="link">
                    Watch video
                  </a>
                )}
                {talk.slides && (
                  <a href={talk.slides} className="link">
                    View slides
                  </a>
                )}
              </p>
            )}
            {talk.tags && <p className="mt-4 text-base text-muted-foreground">{talk.tags.join(", ")}</p>}
          </div>
        </article>
      ))}
    </div>
  )
}
