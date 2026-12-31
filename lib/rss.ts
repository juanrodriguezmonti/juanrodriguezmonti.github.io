import { site } from "@/lib/site"

type Item = { title: string; path: string; date: string; description?: string }

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

export function rss({ title, description, path, items }: { title: string; description: string; path: string; items: Item[] }) {
  const entries = items
    .map((item) => {
      const url = `${site.url}${item.path}`
      return `<item><title>${escape(item.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(item.date).toUTCString()}</pubDate><description>${escape(item.description ?? "")}</description></item>`
    })
    .join("\n")

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${escape(title)}</title><link>${site.url}/</link><description>${escape(description)}</description><language>en</language>
<atom:link href="${site.url}${path}" rel="self" type="application/rss+xml"/>
${entries}
</channel></rss>
`,
    { headers: { "Content-Type": "application/rss+xml" } },
  )
}
