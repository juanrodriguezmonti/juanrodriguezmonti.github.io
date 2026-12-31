import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { EditionView } from "@/components/edition"
import { getEditions, getTopic, topics } from "@/lib/digest"

interface TopicPageProps {
  params: Promise<{ topic: string }>
}

export function generateStaticParams() {
  return topics.map(({ id }) => ({ topic: id }))
}

async function findLatest(params: TopicPageProps["params"]) {
  const topic = getTopic((await params).topic)
  return topic && getEditions(topic)[0]
}

/** Always the latest edition. Each one keeps its own address at /digest/<topic>/<date>/ */
export default async function TopicPage({ params }: TopicPageProps) {
  const latest = await findLatest(params)
  if (!latest) notFound()
  return <EditionView edition={latest} />
}

export async function generateMetadata({ params }: TopicPageProps): Promise<Metadata> {
  const latest = await findLatest(params)
  if (!latest) return {}
  return {
    title: `${latest.topic.name} Digest | Juan Rodriguez Monti`,
    description: latest.summary,
    alternates: { canonical: latest.href },
  }
}
