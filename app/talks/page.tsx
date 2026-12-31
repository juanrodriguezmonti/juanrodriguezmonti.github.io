import { getTalks } from "@/lib/talks"
import { Video } from "@/components/video"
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
            <p className="font-bold text-foreground">{talk.event}</p>
            <time dateTime={talk.date}>{formatDate(talk.date)}</time>
            {talk.location && <p>{talk.location}</p>}
          </div>
          <div className="max-w-2xl">
            <h2 className="text-xl">{talk.title}</h2>
            {talk.video && (
              <div className="mb-4 mt-3">
                <Video id={new URL(talk.video).searchParams.get("v")!} title={talk.title} />
              </div>
            )}
            <p className="mt-2 whitespace-pre-line">{talk.description}</p>
            {(talk.video || talk.slides) && (
              <p className="mt-3 flex gap-6">
                {talk.video && (
                  <a href={talk.video} className="link">
                    Watch on YouTube
                  </a>
                )}
                {talk.slides && (
                  <a href={talk.slides} className="link">
                    View slides
                  </a>
                )}
              </p>
            )}
            {talk.tags && <p className="meta mt-3">{talk.tags.join(", ")}</p>}
          </div>
        </article>
      ))}
    </div>
  )
}
