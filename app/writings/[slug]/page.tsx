import { notFound } from "next/navigation"
import Link from "next/link"
import type { Metadata } from "next"
import "katex/dist/katex.min.css"
import { ArticleBody } from "@/components/article-body"
import { getAllPosts, getPostBySlug } from "@/lib/posts"
import { formatDate } from "@/lib/utils"

interface ArticlePageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return getAllPosts().map(({ slug }) => ({ slug }))
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const post = getPostBySlug((await params).slug)
  if (!post) notFound()

  return (
    <article className="mx-auto w-full max-w-[46rem] overflow-x-clip px-5 pb-24 sm:px-8 lg:overflow-x-visible">
      <header className="pb-12 pt-14 sm:pt-20">
        <Link href="/writings" className="text-base text-primary hover:underline">
          All articles
        </Link>
        <h1 className="mt-6 text-[2.75rem] leading-none sm:text-6xl sm:leading-[0.98]">{post.title}</h1>
        <p className="mt-6 text-base text-muted-foreground">
          <time dateTime={post.date}>{formatDate(post.date)}</time>, {post.readingTime}
        </p>
        {post.excerpt && <p className="mt-8 text-2xl leading-snug text-muted-foreground">{post.excerpt}</p>}
      </header>

      <ArticleBody source={post.content} />

      <footer className="mt-20 border-t pt-8">
        <h2 className="text-2xl">About the Author</h2>
        <p className="mt-3 text-muted-foreground">
          Juan Rodriguez Monti is a Senior Backend Software Developer and University Professor specializing in Python,
          Algorithms, Machine Learning, and Data Structures. He loves coding, teaching, and sharing knowledge with the
          developer community.
        </p>
        <Link href="/about" className="link mt-4 inline-block">
          More about Juan
        </Link>
      </footer>
    </article>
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
      authors: ["Juan Rodriguez Monti"],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt ?? post.description,
    },
  }
}
