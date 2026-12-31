import { getAllPosts } from "@/lib/posts"
import { site } from "@/lib/site"

export const dynamic = "force-static"

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

export function GET() {
  const items = getAllPosts()
    .map((post) => {
      const url = `${site.url}/writings/${post.slug}/`
      return `<item><title>${escape(post.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(post.date).toUTCString()}</pubDate><description>${escape(post.description ?? "")}</description></item>`
    })
    .join("\n")

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${site.name}</title><link>${site.url}/</link><description>Cloud architecture, security and Python</description><language>en</language>
<atom:link href="${site.url}/feed.xml" rel="self" type="application/rss+xml"/>
${items}
</channel></rss>
`,
    { headers: { "Content-Type": "application/rss+xml" } },
  )
}
