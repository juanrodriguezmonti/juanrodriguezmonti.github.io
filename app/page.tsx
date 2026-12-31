import Link from "next/link"
import { ArticleBody } from "@/components/article-body"
import { Sidebar } from "@/components/sidebar"
import { getAllPosts, getOpening } from "@/lib/posts"
import { formatDate } from "@/lib/utils"

export default function Home() {
  const [latest, ...older] = getAllPosts()

  return (
    <div className="with-sidebar">
      <div>
        <article className="pb-8">
          <h1>
            <Link href={`/writings/${latest.slug}`} className="hover:text-primary">
              {latest.title}
            </Link>
          </h1>
          <p className="meta mb-6 mt-2">
            <time dateTime={latest.date}>{formatDate(latest.date)}</time>
          </p>
          <ArticleBody source={getOpening(latest.content)} />
          <p className="mt-5">
            <Link href={`/writings/${latest.slug}`} className="link">
              Continue reading
            </Link>
          </p>
        </article>

        {older.slice(0, 5).map((post) => (
          <article key={post.slug} className="border-t py-6">
            <h2 className="text-[1.35rem]">
              <Link href={`/writings/${post.slug}`} className="hover:text-primary">
                {post.title}
              </Link>
            </h2>
            <p className="meta mt-1">
              <time dateTime={post.date}>{formatDate(post.date)}</time>
            </p>
            {post.description && <p className="mt-2">{post.description}</p>}
          </article>
        ))}

        <p className="border-t pt-6">
          <Link href="/writings" className="link">
            All articles
          </Link>
        </p>
      </div>
      <Sidebar />
    </div>
  )
}
