import Image from "next/image"
import Link from "next/link"
import { site } from "@/lib/site"
import { getEditions, topics } from "@/lib/digest"
import { getTalks } from "@/lib/talks"
import { formatDate } from "@/lib/utils"

export async function Sidebar() {
  const talks = (await getTalks()).slice(0, 3)

  return (
    <aside className="space-y-9 font-sans text-[0.925rem] leading-normal">
      <section>
        <Image
          src="/juan-portrait.webp"
          alt="Watercolor portrait of Juan Rodriguez Monti"
          width={800}
          height={800}
          className="mb-4 w-52 lg:w-full"
          priority
        />
        <p>
          I build software and I break it. I do offensive security research, founded{" "}
          <a href="https://www.deauty.tech" className="link">
            Deauty Labs
          </a>
          , and write here about security, architecture and Python.{" "}
          <Link href="/about" className="link">
            More about me
          </Link>
        </p>
        <p className="mt-3 flex flex-wrap gap-x-4">
          <a href={`mailto:${site.email}`} className="link w-full">
            {site.email}
          </a>
          <a href={site.github} className="link">
            GitHub
          </a>
          <a href={site.linkedin} className="link">
            LinkedIn
          </a>
        </p>
      </section>

      <section>
        <h2 className="mb-3 border-b pb-1.5 text-base">Daily digest</h2>
        <ul className="space-y-3">
          {topics.flatMap((topic) => getEditions(topic).slice(0, 1)).map(({ topic, title, date }) => (
            <li key={topic.id}>
              <span className="block text-muted-foreground">
                {topic.name}, {formatDate(date)}
              </span>
              <Link href={`/digest/${topic.id}`} className="link">
                {title}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-3">
          <Link href="/digest" className="link">
            All digests
          </Link>
        </p>
      </section>

      <section>
        <h2 className="mb-3 border-b pb-1.5 text-base">My latest book</h2>
        <div className="flex gap-4">
          <Image src="/complex.webp" alt="" width={720} height={1080} className="h-fit w-24 shrink-0" />
          <p>
            <Link href="/comple-systems-at-scale" className="link">
              Complex Systems at Scale
            </Link>
            <span className="mt-1 block">
              18 chapters on building critical, secure software. Coming soon, free in PDF and EPUB.
            </span>
          </p>
        </div>
      </section>

      <section>
        <h2 className="mb-3 border-b pb-1.5 text-base">Recent talks</h2>
        <ul className="space-y-3">
          {talks.map((talk) => (
            <li key={talk.id}>
              <a href={talk.video || "/talks"} className="link">
                {talk.title}
              </a>
              <span className="block text-muted-foreground">{talk.event}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3">
          <Link href="/talks" className="link">
            All talks
          </Link>
        </p>
      </section>
    </aside>
  )
}
