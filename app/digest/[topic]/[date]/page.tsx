import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { EditionView } from "@/components/edition"
import { getEditions, getTopic, topics } from "@/lib/digest"
import { formatDate } from "@/lib/utils"

interface EditionPageProps {
  params: Promise<{ topic: string; date: string }>
}

export function generateStaticParams() {
  return topics.flatMap((topic) => getEditions(topic).map(({ date }) => ({ topic: topic.id, date })))
}

async function find(params: EditionPageProps["params"]) {
  const { topic: id, date } = await params
  const topic = getTopic(id)
  return topic && getEditions(topic).find((edition) => edition.date === date)
}

export default async function EditionPage({ params }: EditionPageProps) {
  const edition = await find(params)
  if (!edition) notFound()
  return <EditionView edition={edition} />
}

export async function generateMetadata({ params }: EditionPageProps): Promise<Metadata> {
  const edition = await find(params)
  if (!edition) return {}
  const { topic, date, title, summary } = edition
  return {
    title: `${title} | ${topic.name} Digest, ${formatDate(date)}`,
    description: summary,
    openGraph: { title, description: summary, type: "article", publishedTime: date },
  }
}
