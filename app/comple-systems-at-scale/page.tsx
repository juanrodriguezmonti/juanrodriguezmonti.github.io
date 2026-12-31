import type { Metadata } from "next"
import Image from "next/image"

export const metadata: Metadata = {
  title: "Complex Systems at Scale | Juan Rodriguez Monti",
  description: "Building Critical and Secure Software with Next.js, FastAPI, and AWS.",
}

const bookParts = [
  {
    title: "Part I - Foundations of Complex Systems",
    chapters: [
      "01. What Makes a System Complex - emergence, feedback loops, failure modes",
      "02. The Stack as a System - Next.js + FastAPI + AWS architecture map",
      "03. Designing for Scale from Day One - patterns that age well",
    ],
  },
  {
    title: "Part II - The Modern Frontend",
    chapters: [
      "04. Next.js as the Backbone - App Router, Server Components, streaming",
      "05. Vercel vs. AWS - choosing your deployment surface",
      "06. Frontend at Scale - CDN, caching, edge delivery",
    ],
  },
  {
    title: "Part III - Microservices with FastAPI",
    chapters: [
      "07. Why FastAPI for Microservices - async, OpenAPI, validation",
      "08. Lambdas vs. EC2 - deployment trade-offs on AWS",
      "09. Service Communication and Resilience - queues, retries, circuit breakers",
      "10. Observability - logs, metrics, traces, OpenTelemetry",
    ],
  },
  {
    title: "Part IV - Security: Secure from Code",
    chapters: [
      "11. Security Starts in Development - threat modeling, secrets, SAST",
      "12. OWASP Top 10 in the Real World - vulnerabilities and practical fixes",
      "13. Pentesting Your Own Infrastructure - nmap, nikto, sqlmap, Burp in CI/CD",
      "14. Hardening AWS - IAM least privilege, VPC, reverse proxy, WAF",
    ],
  },
  {
    title: "Part V - AI-Native Systems",
    chapters: [
      "15. What AI-Native Really Means - LLMs as infrastructure",
      "16. AI in the Development Workflow - coding, testing, PR review, incident triage",
      "17. Building AI-Powered Features - RAG, embeddings, function calling, agentic flows",
      "18. The Complexity Ahead - AI security, observability, compliance",
    ],
  },
]

export default function ComplexSystemsAtScalePage() {
  return (
    <>
      {/* Same ink as the book cover in both themes */}
      <section className="bg-[#0a141e] text-[#e4eaed]">
        <div className="wrap grid items-center gap-x-16 gap-y-12 py-16 md:grid-cols-[minmax(0,1fr)_20rem] md:py-24">
          <div>
            <h1 className="text-6xl leading-[0.92] sm:text-7xl">
              Complex Systems <span className="text-[#7dbbd8]">at Scale</span>
            </h1>
            <p className="mt-6 text-2xl leading-snug">
              Building Critical and Secure Software with Next.js, FastAPI, and AWS.
            </p>
            <p className="mt-6 max-w-xl text-lg text-[#b4c0c8]">
              This book follows the real journey from a lean v0.1 stack to enterprise-grade systems: architecture,
              frontend, microservices, security by design, and AI-native patterns for modern teams.
            </p>
            <p className="mt-4 text-[#b4c0c8]">5 parts, 18 chapters. For engineers, tech leads and EMs.</p>
            <p className="mt-8 flex items-baseline gap-3 font-medium">
              <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#f5764c]" />
              Coming soon. It will soon be released free of charge in PDF and EPUB.
            </p>
          </div>
          <Image
            src="/complex.webp"
            alt="Complex Systems at Scale cover"
            width={720}
            height={1080}
            className="w-56 md:w-full"
            priority
          />
        </div>
      </section>

      <section className="wrap py-20">
        <h2 className="section-title">Table of Contents</h2>
        <p className="mb-10 mt-4 max-w-2xl text-xl leading-relaxed text-muted-foreground">
          A complete roadmap across architecture, deployment, security, resilience, and AI integration.
        </p>
        {bookParts.map((part) => {
          const [number, name] = part.title.split(" - ")
          return (
            <article key={part.title} className="row">
              <p className="row-label">{number}</p>
              <div>
                <h3 className="text-2xl leading-tight">{name}</h3>
                <ul className="mt-4 space-y-3">
                  {part.chapters.map((chapter) => {
                    const [, num, title, topics] = chapter.match(/^(\d+)\. (.+?) - (.+)$/)!
                    return (
                      <li key={num} className="grid grid-cols-[2.25rem_minmax(0,1fr)]">
                        <span className="tabular-nums text-muted-foreground">{num}</span>
                        <span>
                          <span className="font-semibold">{title}</span>
                          <span className="block text-muted-foreground">{topics}</span>
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </article>
          )
        })}
      </section>
    </>
  )
}
