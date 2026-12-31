import Link from "next/link"
import Image from "next/image"
import { PostList } from "@/components/post-list"
import { getAllPosts } from "@/lib/posts"
import { getFeaturedTalks } from "@/lib/talks"
import { site } from "@/lib/site"

export default async function Home() {
  const posts = getAllPosts().slice(0, 4)
  const [talk] = await getFeaturedTalks()

  return (
    <>
      <section className="wrap grid items-end gap-x-12 gap-y-10 py-14 sm:py-20 md:grid-cols-[minmax(0,1fr)_17rem] lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <h1 className="text-[clamp(2.75rem,6.4vw,4.75rem)] leading-[0.95]">
            Engineering Leader. Cloud Native and Security Focused Architect.{" "}
            <span className="text-primary">20+ Years in Scalable Systems.</span>
          </h1>
          <p className="mt-7 flex items-baseline gap-3 font-medium">
            <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full bg-signal" />
            Currently working as Software Engineering Manager @ RELP
          </p>
          <p className="mt-4 max-w-xl text-xl leading-relaxed text-muted-foreground">
            20+ years leading high-impact engineering teams, driving cloud architecture, improving security, and
            delivering solutions. Committed to engineering best practices, secure development, and a strong Agile
            mindset to foster continuous delivery and team autonomy.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link href="/writings" className="btn">
              Read my articles
            </Link>
            <Link href="/about" className="link">
              More about me
            </Link>
          </div>
        </div>
        <Image
          src="/Juan.jpeg"
          alt="Juan Rodriguez Monti"
          width={1282}
          height={1600}
          className="w-56 rounded md:w-full"
          priority
        />
      </section>

      <section className="wrap pb-20">
        <div className="mb-6 flex items-baseline justify-between gap-6">
          <h2 className="section-title">Recent Writing</h2>
          <Link href="/writings" className="link shrink-0">
            View all
          </Link>
        </div>
        <PostList posts={posts} />
      </section>

      {/* Same ink as the book cover in both themes */}
      <section className="bg-[#0a141e] text-[#e4eaed]">
        <div className="wrap grid items-center gap-x-16 gap-y-10 py-16 md:grid-cols-[16rem_minmax(0,1fr)] md:py-20">
          <Image
            src="/complex.webp"
            alt="Complex Systems at Scale book cover"
            width={720}
            height={1080}
            className="w-48 md:w-full"
          />
          <div>
            <h2 className="text-5xl leading-[0.95] sm:text-6xl">
              Complex Systems <span className="text-[#7dbbd8]">at Scale</span>
            </h2>
            <p className="mt-6 max-w-xl text-xl leading-relaxed text-[#b4c0c8]">
              Building Critical and Secure Software with Next.js, FastAPI, and AWS. A complete practitioner guide from
              early architecture decisions to production security and AI-native systems.
            </p>
            <p className="mt-4 text-[#b4c0c8]">18 chapters in 5 parts, on security, AI and scale.</p>
            <Link
              href="/comple-systems-at-scale"
              className="mt-8 inline-flex rounded bg-[#e4eaed] px-5 py-2.5 font-medium text-[#0a141e] transition-colors hover:bg-white"
            >
              Explore the full syllabus
            </Link>
          </div>
        </div>
      </section>

      {talk && (
        <section className="wrap py-20">
          <div className="mb-6 flex items-baseline justify-between gap-6">
            <h2 className="section-title">Featured Talk</h2>
            <Link href="/talks" className="link shrink-0">
              View all talks
            </Link>
          </div>
          <div className="row">
            <p className="row-label">{talk.event}</p>
            <div>
              <h3 className="text-2xl leading-tight sm:text-[1.75rem]">{talk.title}</h3>
              <p className="mt-3 max-w-2xl text-muted-foreground">{talk.description.split("\n\n")[0]}</p>
              {talk.video && (
                <a href={talk.video} className="link mt-4 inline-block">
                  Watch video
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      <section className="border-t">
        <div className="wrap py-20">
          <h2 className="section-title">Let&apos;s Connect</h2>
          <p className="mt-5 max-w-2xl text-xl leading-relaxed text-muted-foreground">
            I&apos;m always interested in new opportunities, collaborations, or just a good conversation about
            technology and engineering leadership.
          </p>
          <a href={`mailto:${site.email}`} className="btn mt-8">
            Get in touch
          </a>
        </div>
      </section>
    </>
  )
}
