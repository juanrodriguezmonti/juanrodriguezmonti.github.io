import { notFound } from "next/navigation"
import Link from "next/link"
import type { Metadata } from "next"
import "katex/dist/katex.min.css"
import { ArticleBody } from "@/components/article-body"
import { Sidebar } from "@/components/sidebar"
import { getAllPosts, getPostBySlug } from "@/lib/posts"
import { formatDate } from "@/lib/utils"

interface ArticlePageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return getAllPosts().map(({ slug }) => ({ slug }))
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params
  const posts = getAllPosts()
  const index = posts.findIndex((post) => post.slug === slug)
  if (index === -1) notFound()
  const post = posts[index]
  const newer = posts[index - 1]
  const older = posts[index + 1]

  return (
    <div className="with-sidebar">
      <article className="min-w-0">
        <h1>{post.title}</h1>
        <p className="meta mb-8 mt-2">
          <time dateTime={post.date}>{formatDate(post.date)}</time>, {post.readingTime}
          {post.updated && (
            <>
              . Updated <time dateTime={post.updated}>{formatDate(post.updated)}</time>
            </>
          )}
        </p>
        {post.excerpt && <p className="mb-8 text-xl italic leading-relaxed">{post.excerpt}</p>}

        <ArticleBody source={post.content} />

        <nav aria-label="More articles" className="mt-14 grid gap-6 border-t pt-6 sm:grid-cols-2">
          {older && (
            <p>
              <span className="meta block">Previous</span>
              <Link href={`/writings/${older.slug}`} className="link">
                {older.title}
              </Link>
            </p>
          )}
          {newer && (
            <p className="sm:col-start-2 sm:text-right">
              <span className="meta block">Next</span>
              <Link href={`/writings/${newer.slug}`} className="link">
                {newer.title}
              </Link>
            </p>
          )}
        </nav>
      </article>
      <Sidebar />
    </div>
  )
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const post = getPostBySlug((await params).slug)

  if (!post) {
    return {}
  }

  return {
    title: `${post.title} | Juan Rodriguez Monti`,
    description: post.excerpt ?? post.description,
    openGraph: {
      title: post.title,
      description: post.excerpt ?? post.description,
      type: "article",
      publishedTime: post.date,
      modifiedTime: post.updated,
      authors: ["Juan Rodriguez Monti"],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt ?? post.description,
    },
  }
}
