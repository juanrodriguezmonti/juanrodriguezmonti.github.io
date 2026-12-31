import { getEditions, topics } from "@/lib/digest"
import { rss } from "@/lib/rss"
import { site } from "@/lib/site"

export const dynamic = "force-static"

export function GET() {
  const editions = topics
    .flatMap(getEditions)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 60)

  return rss({
    title: `${site.name}: Daily Digest`,
    description: "The day's AI research, security and technology",
    path: "/digest/feed.xml",
    items: editions.map(({ topic, title, date, summary, href }) => ({
      title: `${topic.name}: ${title}`,
      date,
      description: summary,
      path: href,
    })),
  })
}
