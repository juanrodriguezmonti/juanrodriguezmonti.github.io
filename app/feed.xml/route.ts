import { getAllPosts } from "@/lib/posts"
import { rss } from "@/lib/rss"
import { site } from "@/lib/site"

export const dynamic = "force-static"

export function GET() {
  return rss({
    title: site.name,
    description: "Cloud architecture, security and Python",
    path: "/feed.xml",
    items: getAllPosts().map(({ slug, ...post }) => ({ ...post, path: `/writings/${slug}/` })),
  })
}
