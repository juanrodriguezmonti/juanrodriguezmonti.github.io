import type { Metadata } from "next"
import Image from "next/image"
import { site } from "@/lib/site"

export const metadata: Metadata = {
  title: "About | Juan Rodriguez Monti",
  description: "Software expert and offensive security researcher with 20+ years building, running and breaking systems. Founder of Deauty Labs and author of Complex Systems at Scale.",
}

const jobs = [
  {
    role: "Founder",
    company: "Deauty Labs",
    url: "https://www.deauty.tech",
    when: "2024 - Present · Buenos Aires, Argentina and remote",
    summary: "Independent security and AI lab. We assess critical systems with manual work and AI-assisted red teaming, and take AI to production with evals, guardrails and costs under control. I lead the technical work, with a senior core and specialists who join each project.",
    points: [
      "Security reviews of web and mobile products, APIs and cloud, with controlled exploitation and retest",
      "Security of LLMs, agents and RAG: prompt injection, tool permissions, data exfiltration and tenant isolation",
      "AI in production, from a one-week readiness diagnostic to agents with evals and observability"
    ],
    tags: ["Offensive Security", "Red Teaming", "AI Security"]
  },
  {
    role: "Software Engineering Manager",
    company: "RELP",
    when: "March 2024 - Present",
    summary: "Leading a high-performing engineering team of 10 engineers with end-to-end ownership of architecture, backend, frontend, cloud infrastructure, and security. Driving technical strategy and execution of scalable, secure solutions.",
    points: [
      "Defined and executed full-stack technical strategy including architecture decisions",
      "Led cloud-native platform migration improving performance and reducing costs",
      "Implemented security initiatives aligned with industry standards",
      "Improved delivery speed with automated testing and observability tools"
    ],
    tags: ["Team Leadership", "FastAPI", "Cloud Architecture"]
  },
  {
    role: "Head of Software Engineering",
    company: "RELP",
    when: "May 2022 - March 2024 · Brussels, Belgium",
    summary: "Designed and implemented full architecture for large-scale application with multiple asynchronous microservices. Led company's cloud infrastructure transition to AWS.",
    points: [
      "Standardized backend development unifying all microservices under FastAPI",
      "Led AWS migration including first deployment of production workloads",
      "Introduced CI/CD pipelines via GitHub Actions with security testing",
      "Built and scaled team from initial developers to nearly 10 engineers"
    ],
    tags: ["AWS", "Microservices", "Kubernetes"]
  },
  {
    role: "CEO and Founder",
    company: "Fibona Software",
    when: "February 2017 - September 2021 · Buenos Aires, Argentina",
    summary: "Co-founded and led a software development firm focused on delivering tailored web and desktop solutions for mid-size to large clients. Managed growing engineering team and client relationships.",
    points: [
      "Led team of 10+ developers across backend, frontend, and infrastructure",
      "Designed full-stack applications using PHP, Python, and JavaScript",
      "Deployed and managed all infrastructure on AWS",
      "Defined application security practices addressing OWASP threats"
    ],
    tags: ["Entrepreneurship", "Python", "PyQt"]
  },
  {
    role: "Senior Software Engineering Manager",
    company: "Lucnos Software Development",
    when: "December 2012 - December 2016 · Junín, Argentina",
    summary: "Led full-cycle software development projects focusing on delivery of robust web applications. Designed software architecture for over 20 medium to large-scale applications.",
    points: [],
    tags: ["Project Management", "Architecture", "MongoDB"]
  },
  {
    role: "Professional Technical Writer",
    company: "Freelance",
    when: "January 2004 - August 2010",
    summary: "Technical writer for international magazines including Linux User, Linux Magazine, Newsforge. Published articles in ACM.org and served as technical reviewer for O'Reilly's \"Knoppix Hacks 2nd Edition\".",
    points: [],
    tags: ["Technical Writing", "Linux", "Publications"]
  }
]

const skills: { area: string; items: [string, string][] }[] = [
  {
    area: "Offensive Security",
    items: [
      ["Web, Mobile & API Pentesting", "Manual testing guided by OWASP ASVS."],
      ["Cloud Security", "IAM, storage, secrets and network exposure."],
      ["AI Red Teaming", "LLMs, agents and RAG, with the OWASP LLM Top 10."],
      ["Reporting", "Reproducible findings, prioritized fixes and retest."]
    ]
  },
  {
    area: "Leadership & Management",
    items: [
      ["Team Leadership", "Building, mentoring, and scaling high-performing teams."],
      ["Technical Strategy", "Defining and executing technology roadmaps."],
      ["Project Management", "Agile, Kanban, delivery and execution."],
      ["Mentoring", "Coaching engineers and fostering growth."]
    ]
  },
  {
    area: "Cloud & DevOps",
    items: [
      ["AWS & Cloud", "Architecting and operating scalable cloud platforms."],
      ["Kubernetes", "Orchestrating containers and microservices."],
      ["CI/CD & Automation", "GitHub Actions, pipelines, infrastructure as code."]
    ]
  },
  {
    area: "Frontend",
    items: [
      ["Next.js", "Fullstack React framework for modern web apps."],
      ["React", "Component-based UI development, hooks, state management."],
      ["TypeScript", "Type-safe JavaScript for scalable frontend codebases."]
    ]
  },
  {
    area: "Backend",
    items: [
      ["FastAPI", "High-performance Python APIs and microservices."],
      ["Flask", "Lightweight Python web applications and APIs."],
      ["Node.js", "JavaScript runtime for scalable backend services."],
      ["Rust", "Safe, fast, and modern backend systems."]
    ]
  },
  {
    area: "Secure Development",
    items: [
      ["Security Practices", "Secure software development, compliance, best practices."],
      ["OWASP", "Threat modelling, secure coding, vulnerability management."]
    ]
  },
  {
    area: "Other Strengths",
    items: [
      ["Technical Writing", "Articles, documentation, knowledge sharing."],
      ["Teaching", "University-level courses, mentoring, workshops."],
      ["Entrepreneurship", "Startups, business development, innovation."]
    ]
  }
]

export default function AboutPage() {
  return (
    <div className="wrap pb-24">
      <header className="grid items-start gap-x-14 gap-y-8 pb-10 pt-10 md:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="max-w-2xl">
          <h1>About Me</h1>
          <p className="mt-4 text-lg">
            I&apos;m a software expert and offensive security researcher. I&apos;ve spent more than twenty years building
            systems, running them in production and leading the teams that keep them alive. Today I also attack them, with
            permission, to find what fails before someone else does.
          </p>
          <p className="mt-4 text-lg">
            In 2024 I founded{" "}
            <a href="https://www.deauty.tech" className="link">
              Deauty Labs
            </a>
            , a boutique security and AI lab.
          </p>
          <p className="mt-5 flex flex-wrap gap-x-6 gap-y-1">
            <a href="/JuanRodriguezMontiCV2025.pdf" className="link font-bold">
              Download CV (PDF)
            </a>
            <a href={site.github} className="link">
              GitHub
            </a>
            <a href={site.linkedin} className="link">
              LinkedIn
            </a>
            <a href={`mailto:${site.email}`} className="link">
              Email
            </a>
          </p>
        </div>
        <Image
          src="/juan-portrait.webp"
          alt="Watercolor portrait of Juan Rodriguez Monti"
          width={800}
          height={800}
          className="w-52 md:w-full"
          priority
        />
      </header>

      <section className="max-w-2xl space-y-4 pb-14">
        <h2 className="text-2xl">Offensive Security</h2>
        <p>
          Security came as a natural consequence of building software: after enough years, you learn where things break.
          I look for real attack paths, the ones a scanner doesn&apos;t see, and I read a system the way the person who
          wrote it would.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Web, mobile and APIs:</strong> authentication and sessions, broken authorization (BOLA/IDOR),
            injection, SSRF, and abuse of the business logic
          </li>
          <li>
            <strong>Cloud and infrastructure:</strong> public exposure, excessive permissions, secrets, storage and
            network
          </li>
          <li>
            <strong>AI systems:</strong> prompt injection, what an agent can do and with whose credentials, data
            exfiltration, and isolation between customers
          </li>
        </ul>
        <p>
          I work within an authorized scope, reproduce every finding by hand, and explain what it allows and how to fix
          it. A finding without evidence is an opinion.
        </p>
        <p>
          On the research side, I&apos;m the author of{" "}
          <a href="/writings/cryptographically-self-verifying-systems/" className="link">
            Cryptographically Self-Verifying Systems
          </a>
          , a protocol that lets a platform handle vulnerability reports it can&apos;t read. I spoke about{" "}
          <a href="https://www.youtube.com/watch?v=m9JVPpmNzOM" className="link">
            pentesting infrastructure, APIs and web applications
          </a>{" "}
          at Nerdearla 2025.
        </p>
      </section>

      <section className="max-w-2xl space-y-4 pb-14">
        <h2 className="text-2xl">Software and Teams</h2>
        <p>
          My technical background spans AWS and cloud platforms, distributed architectures, secure software development,
          and resilient systems design. I also lead people: I focus on technical excellence, career growth, and a culture
          of ownership, autonomy, and collaboration.
        </p>
        <p>
          Throughout my career I&apos;ve founded companies, led technical transformations, taught at university, and
          written for international technical publications. My latest book is{" "}
          <a href="/comple-systems-at-scale/" className="link">
            Complex Systems at Scale
          </a>
          .
        </p>
      </section>

      <section className="pb-14">
        <h2 className="mb-4 text-2xl">Professional Experience</h2>
        {jobs.map((job) => (
          <article key={job.role} className="row">
            <p className="row-label">{job.when}</p>
            <div className="max-w-2xl">
              <h3 className="text-xl">
                {job.role}, {"url" in job ? <a href={job.url} className="link">{job.company}</a> : job.company}
              </h3>
              <p className="mt-2">{job.summary}</p>
              {job.points.length > 0 && (
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {job.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
              <p className="mt-2 meta">{job.tags.join(", ")}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="pb-14">
        <h2 className="mb-4 text-2xl">Education &amp; Teaching</h2>
        <article className="row">
          <p className="row-label">2017 - 2023 · 6 years</p>
          <div className="max-w-2xl">
            <h3 className="text-xl">
              Professor Computer Science &amp; Data Structures, UNNOBA
            </h3>
            <p className="mt-2">
              Taught Computer Science fundamentals, Data Structures, and advanced algorithms to undergraduate students.
              Developed curriculum and conducted research in algorithm optimization.
            </p>
          </div>
        </article>
      </section>

      <section>
        <h2 className="mb-4 text-2xl">Technical Skills</h2>
        {skills.map(({ area, items }) => (
          <div key={area} className="row">
            <h3 className="text-lg">{area}</h3>
            <dl className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
              {items.map(([name, detail]) => (
                <div key={name}>
                  <dt className="font-bold">{name}</dt>
                  <dd className="text-muted-foreground">{detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </section>
    </div>
  )
}
