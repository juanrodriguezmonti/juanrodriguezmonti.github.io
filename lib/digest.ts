import fs from "fs"
import path from "path"
import matter from "gray-matter"
import { toDay } from "@/lib/posts"

const DIGEST_DIR = path.join(process.cwd(), "content/digest")

/** One folder per topic in content/digest, one YYYY-MM-DD.md file per day. */
export const topics = [
  { id: "ai", name: "AI Research", description: "The day's preprints, papers and investigations. No product news." },
  { id: "security", name: "Security", description: "Exploited vulnerabilities, advisories, incidents and research." },
  { id: "tech", name: "Technology", description: "Languages, databases, cloud, open source and industry." },
] as const

export type Topic = (typeof topics)[number]

export type Edition = {
  topic: Topic
  date: string
  title: string
  summary?: string
  content: string
  href: string
}

function readEdition(topic: Topic, file: string): Edition {
  const day = path.basename(file, ".md")
  const { data, content } = matter(fs.readFileSync(path.join(DIGEST_DIR, topic.id, file), "utf8"))

  if (!data.title || toDay(data.date) !== day || Number.isNaN(Date.parse(day))) {
    throw new Error(`content/digest/${topic.id}/${file}: needs a "title" and a "date" equal to the file name`)
  }

  return { topic, date: day, title: data.title, summary: data.summary, content, href: `/digest/${topic.id}/${day}/` }
}

/** Newest first. */
export function getEditions(topic: Topic): Edition[] {
  const dir = path.join(DIGEST_DIR, topic.id)
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".md"))
    .sort()
    .reverse()
    .map((file) => readEdition(topic, file))
}

export function getTopic(id: string) {
  return topics.find((topic) => topic.id === id)
}
