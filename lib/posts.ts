import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'

const POSTS_DIR = path.join(process.cwd(), 'content/blog')

export type Post = {
  slug: string
  title: string
  date: string
  /** Last revision, when it changed after publication */
  updated?: string
  description?: string
  excerpt?: string
  draft: boolean
  content: string
  readingTime: string
}

function readPost(file: string): Post {
  const slug = path.basename(file, '.md')
  const { data, content } = matter(fs.readFileSync(path.join(POSTS_DIR, file), 'utf8'))

  const date = toDay(data.date)

  if (!data.title || Number.isNaN(Date.parse(date))) {
    throw new Error(`content/blog/${file}: "title" and a valid "date" (YYYY-MM-DD) are required`)
  }

  const body = stripTitleHeading(content, data.title)

  return {
    slug,
    title: data.title,
    date,
    updated: toDay(data.updated) || undefined,
    description: data.description,
    excerpt: data.excerpt,
    draft: data.draft === true,
    content: body,
    readingTime: `${Math.ceil(body.split(/\s+/).length / 200)} min read`,
  }
}

/** YAML turns an unquoted 2025-05-21 into a Date, a quoted one stays a string. */
export function toDay(value: unknown) {
  return value instanceof Date ? value.toISOString().slice(0, 10) : String(value ?? '')
}

/** The page already prints the title, so a leading "# Same title" would show it twice. */
function stripTitleHeading(content: string, title: string) {
  const match = content.match(/^\s*# (.+)\r?\n/)
  return match && match[1].trim() === title.trim() ? content.slice(match[0].length) : content
}

/** Newest first. Drafts only show up in `pnpm dev`. */
export function getAllPosts(): Post[] {
  return fs
    .readdirSync(POSTS_DIR)
    .filter((file) => file.endsWith('.md'))
    .map(readPost)
    .filter((post) => !post.draft || process.env.NODE_ENV === 'development')
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
}

export function getPostBySlug(slug: string) {
  return getAllPosts().find((post) => post.slug === slug)
}

/** Opening of an article for the home page: everything up to the end of its first section. */
export function getOpening(content: string) {
  const [intro, firstSection = ''] = content.split(/^(?=## )/m).filter((part) => part.trim())
  return intro.startsWith('## ') || intro.length > 600 ? intro : intro + firstSection
}
