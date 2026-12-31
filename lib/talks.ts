import { z } from "zod"

const talkSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  event: z.string(),
  /** YYYY-MM-DD, or YYYY-MM when the exact day is not known */
  date: z.string(),
  location: z.string().optional(),
  video: z.string().optional(),
  slides: z.string().optional(),
  tags: z.array(z.string()).optional(),
  featured: z.boolean().default(false),
})

export type Talk = z.infer<typeof talkSchema>

const talks: Talk[] = [
  {
    id: "pycon-es-2026",
    title: "Designing Real Architectures: When Your System Doesn't Need to Scale to a Million Users",
    description: "Most systems running in production are small applications used by hundreds or thousands of people that are still critical, because they handle money, health, legal decisions, logistics or sensitive data. Their teams often copy patterns from companies that solved different problems, and end up with expensive, fragile over-engineering that a small team can't maintain.\n\nThe talk separates scale from criticality and goes through the most common anti-patterns and the patterns that do work, with real Python code: when a modular monolith wins, when Postgres is enough for everything, when arq or dramatiq replace Kafka, and when well-made backups matter more than sophisticated high availability.\n\nIt closes with a simple mental framework to decide, for each new component, whether the complexity is justified.",
    event: "PyCon España 2026",
    date: "2026-11-07",
    location: "Barcelona, Spain",
    video: "https://www.youtube.com/watch?v=9vMizdod_Rg",
    slides: "",
    tags: ["python", "architecture", "reliability", "postgres", "overengineering"],
    featured: true,
  },
  {
    id: "nerdearla-2026",
    title: "You're Not Netflix: When Your System Doesn't Need to Scale to a Million Users",
    description: "The industry talks all the time about scaling to millions of users, but most systems in production are not Netflix, Uber or a global social network. The trouble starts when we copy solutions from another scale and context: premature microservices, unnecessary Kubernetes, event sourcing where a transaction was enough, Kafka for flows Postgres could handle.\n\nThis talk proposes a simple but key distinction: scale is not the same as criticality. A critical system may have only 200 users and still has to work, withstand failures, protect its data and be understandable by the team that maintains it.\n\nWe go through anti-patterns and sober alternatives for designing real architectures that small and medium teams can operate. The idea is not to romanticize simplicity, but to learn when complexity is justified, when it adds value and when we only copy it out of inertia.",
    event: "Nerdearla 2026",
    date: "2026-09-22",
    location: "Online",
    video: "https://www.youtube.com/watch?v=nGeiH6GSIuU",
    slides: "",
    tags: ["architecture", "scalability", "backend", "devops", "reliability"],
    featured: true,
  },
  {
    id: "nerdearla-2025-pentesting",
    title: "Security from Code and Pentesting of Infrastructure, APIs and Web Applications",
    description: "This talk introduces developers, DevOps experts, and relevant profiles such as managers to the fundamentals of pentesting and server and API protection.\n\nExplains what pentesting is in cloud and web environments and its importance, all illustrated with examples.\n\nIt covers common API vulnerabilities such as injection, broken authentication, OWASP10, and data exposure on Linux servers. It also analyzes situations involving reverse proxies such as Nginx, port management, and SSH hardening, and proposes agile solutions that can be implemented as efficiently as possible.\n\nIt introduces tools such as nmap, nikto, sqlmap, and Burp Suite, among many others, with live demos.\n\nIt offers mitigation practices: input validation, HTTPS, attack control, and CI/CD scanning.\n\nFocusing on the idea that security starts in development and ends in production, with practical demos and real-life cases, this talk can be useful for developers, cloud engineers, and managers interested in technical aspects.",
    event: "Nerdearla 2025",
    date: "2025-09-23",
    location: "Buenos Aires, Argentina",
    video: "https://www.youtube.com/watch?v=m9JVPpmNzOM",
    slides: "",
    tags: ["security", "pentesting", "owasp", "apis", "devops", "infrastructure"],
    featured: true,
  },
  {
    id: "nerdearla-2024",
    title: "From Flask to FastAPI: A Journey to Better Performance and Scalability",
    description: "Join this talk to discover how I migrated from Flask to FastAPI and completely transformed a backend application to improve its performance and scalability. In this session, I'll share my experience and lessons learned during this migration process, from initial motivations to challenges and benefits obtained.\n\nWe'll start by exploring the limitations and issues I faced with Flask, and how these led me to consider FastAPI as an alternative. We'll look at the fundamental differences between Flask and FastAPI in terms of architecture, performance, and ease of use.\n\nThen, we'll dive into the migration process itself, covering how to migrate routes, manage dependencies, and configure middleware. We'll analyze how FastAPI facilitates the creation of fast and efficient APIs thanks to its integration with Pydantic and its native ability to handle asynchronicity.\n\nAdditionally, we'll discuss how the application's performance improved after the migration, including load tests and comparative benchmarks. I'll also talk about scalability and how FastAPI, combined with tools like Uvicorn and Docker, facilitates deployment and management in production environments.\n\nFinally, I'll share practical tips and best practices for those considering a similar migration. This talk is ideal for developers looking to modernize their backend applications, improve performance, and learn about the advantages of FastAPI over Flask.",
    event: "Nerdearla 2024",
    date: "2024-09",
    location: "Buenos Aires, Argentina",
    video: "https://www.youtube.com/watch?v=1DybqRECfUM",
    slides: "/JuanRodriguezMonti-FromFlasktoFastAPI-rev1.0.pdf",
    tags: ["python", "fastapi", "flask", "backend", "performance", "migration"],
    featured: false,
  },
  {
    id: "pycon-es-2016-events",
    title: "My Experience Organizing Python Events Using Python!",
    description: "I'll share how to organize a Python event using Python-developed tools. I'll present well-known tools applied to event organization and also other Free Software developments, both our own and from colleagues with whom we've organized several events in Argentina, that will simplify the tasks for organizers and speakers. I aim to provide a comprehensive view of how to start organizing an event from scratch to its most complex parts.",
    event: "PyCon España 2016",
    date: "2016-10-08",
    location: "Almería, Spain",
    video: "https://www.youtube.com/watch?v=6RGGFUY7quk",
    slides: "",
    tags: ["python", "events", "organization", "community"],
    featured: false,
  },
  {
    id: "pycon-es-2016-pyqt",
    title: "Introduction to PyQt",
    description: "This talk aims to address a common issue that arises for new programmers approaching PyQt: the learning curve, as it's not simple to start using PyQt for beginners. Introduction, framework presentation, and much more.",
    event: "PyCon España 2016",
    date: "2016-10-09",
    location: "Almería, Spain",
    video: "https://www.youtube.com/watch?v=fepmBpDjfNg",
    slides: "",
    tags: ["python", "pyqt", "gui", "development"],
    featured: false,
  }
]

export async function getTalks(): Promise<Talk[]> {
  return talks
}

export async function getFeaturedTalks(): Promise<Talk[]> {
  const allTalks = await getTalks()
  return allTalks.filter(talk => talk.featured)
} 