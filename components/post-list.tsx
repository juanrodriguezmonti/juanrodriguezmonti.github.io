import Link from "next/link"
import type { Post } from "@/lib/posts"
import { formatDate } from "@/lib/utils"

export function PostList({ posts }: { posts: Post[] }) {
  return (
    <ul>
      {posts.map((post) => (
        <li key={post.slug} className="row group relative">
          <div className="row-label">
            <time dateTime={post.date}>{formatDate(post.date, "short")}</time>
            <span className="ml-3 md:ml-0 md:block">{post.draft ? "Draft" : post.readingTime}</span>
          </div>
          <div>
            <h3 className="text-2xl leading-tight sm:text-[1.75rem]">
              {/* the pseudo-element makes the whole row clickable */}
              <Link href={`/writings/${post.slug}`} className="after:absolute after:inset-0 group-hover:text-primary">
                {post.title}
              </Link>
            </h3>
            {post.description && <p className="mt-2 max-w-2xl text-muted-foreground">{post.description}</p>}
          </div>
        </li>
      ))}
    </ul>
  )
}
