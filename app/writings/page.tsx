import type { Metadata } from "next"
import Link from "next/link"
import { PageHeader } from "@/components/page-header"
import { getAllPosts } from "@/lib/posts"
import { formatDate } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Writing | Juan Rodriguez Monti",
  description: "Insights on engineering leadership, cloud architecture, and building scalable systems",
}

export default function WritingsPage() {
  return (
    <div className="wrap pb-16">
      <PageHeader title="All articles" />
      <ul>
        {getAllPosts().map((post) => (
          <li key={post.slug} className="row">
            <time dateTime={post.date} className="row-label">
              {formatDate(post.date)}
            </time>
            <div className="max-w-2xl">
              <h2 className="text-xl">
                <Link href={`/writings/${post.slug}`} className="link">
                  {post.title}
                </Link>
              </h2>
              {post.description && <p className="mt-1">{post.description}</p>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
