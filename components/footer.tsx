import { site } from "@/lib/site"

export default function Footer() {
  return (
    <footer className="border-t">
      <div className="wrap flex flex-col justify-between gap-6 py-10 text-base text-muted-foreground sm:flex-row">
        <p>
          © {new Date().getFullYear()} {site.name}
        </p>
        <ul className="flex flex-wrap gap-x-7 gap-y-2">
          <li>
            <a className="hover:text-foreground hover:underline" href={`mailto:${site.email}`}>
              Email
            </a>
          </li>
          <li>
            <a className="hover:text-foreground hover:underline" href={site.github}>
              GitHub
            </a>
          </li>
          <li>
            <a className="hover:text-foreground hover:underline" href={site.linkedin}>
              LinkedIn
            </a>
          </li>
        </ul>
      </div>
    </footer>
  )
}
