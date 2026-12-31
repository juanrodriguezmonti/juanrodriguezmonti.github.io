import Image from "next/image"
import type { Metadata } from "next"
import { site } from "@/lib/site"

export const metadata: Metadata = {
  title: "About | Juan Rodriguez Monti",
  description: "Software Engineering Manager with 20+ years leading high-impact teams and cloud architecture",
}

const jobs = [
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
    area: "Security",
    items: [
      ["Security", "Secure software development, compliance, best practices."],
      ["OWASP", "Threat modelling, secure coding, vulnerability management."],
      ["Cloud Security", "IAM, encryption, network security in AWS and Kubernetes."]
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
      <header className="grid items-end gap-x-12 gap-y-8 pb-16 pt-14 sm:pt-20 md:grid-cols-[minmax(0,1fr)_14rem]">
        <div>
          <h1 className="text-5xl leading-[0.95] sm:text-6xl">About Me</h1>
          <p className="mt-6 flex items-baseline gap-3 font-medium">
            <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full bg-signal" />
            Current: Software Engineering Manager @ RELP
          </p>
          <p className="mt-4 max-w-2xl text-xl leading-relaxed text-muted-foreground">
            I&apos;m a seasoned Software Engineering Manager with over two decades of experience driving full-stack
            technical strategy and leading high-impact teams. Currently at RELP, I lead a team of 10 engineers with
            end-to-end ownership of architecture, backend, frontend, cloud infrastructure, and security.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
            <a href="/JuanRodriguezMontiCV2025.pdf" className="btn">
              Download CV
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
          </div>
        </div>
        <Image src="/Juan.jpeg" alt="Juan Rodriguez Monti" width={1282} height={1600} className="w-40 rounded md:w-full" />
      </header>

      <div className="max-w-2xl space-y-5 pb-20 text-lg">
        <p>
          I drive technical strategy, team development, and execution of scalable, secure solutions aligned with
          business goals. My technical background spans AWS and cloud platforms, distributed architectures, secure
          software development, and resilient systems design.
        </p>
        <p>
          As a people-first leader, I focus on technical excellence, career growth, and creating a culture of ownership,
          autonomy, and collaboration. I believe great systems start with great teams.
        </p>
        <p>
          Throughout my career, I&apos;ve founded companies, led technical transformations, taught at universities, and
          written for international technical publications. I&apos;m always open to meaningful adventures in engineering,
          design, cloud transformation, and scaling modern infrastructures.
        </p>
      </div>

      <section className="pb-20">
        <h2 className="section-title mb-6">Professional Experience</h2>
        {jobs.map((job) => (
          <article key={job.role} className="row">
            <p className="row-label">{job.when}</p>
            <div className="max-w-2xl">
              <h3 className="text-2xl leading-tight">
                {job.role}, <span className="text-primary">{job.company}</span>
              </h3>
              <p className="mt-3">{job.summary}</p>
              {job.points.length > 0 && (
                <ul className="mt-3 list-disc space-y-1 pl-5 text-muted-foreground">
                  {job.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
              <p className="mt-3 text-base text-muted-foreground">{job.tags.join(", ")}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="pb-20">
        <h2 className="section-title mb-6">Education &amp; Teaching</h2>
        <article className="row">
          <p className="row-label">2017 - 2023 · 6 years</p>
          <div className="max-w-2xl">
            <h3 className="text-2xl leading-tight">
              Professor Computer Science &amp; Data Structures, <span className="text-primary">UNNOBA</span>
            </h3>
            <p className="mt-3">
              Taught Computer Science fundamentals, Data Structures, and advanced algorithms to undergraduate students.
              Developed curriculum and conducted research in algorithm optimization.
            </p>
          </div>
        </article>
      </section>

      <section>
        <h2 className="section-title mb-6">Technical Skills</h2>
        {skills.map(({ area, items }) => (
          <div key={area} className="row">
            <h3 className="text-xl leading-tight">{area}</h3>
            <dl className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
              {items.map(([name, detail]) => (
                <div key={name}>
                  <dt className="font-semibold">{name}</dt>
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
