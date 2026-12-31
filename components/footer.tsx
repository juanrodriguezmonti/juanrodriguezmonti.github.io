import { site } from "@/lib/site"

const links = [
  ["Email", `mailto:${site.email}`],
  ["GitHub", site.github],
  ["LinkedIn", site.linkedin],
  ["RSS", "/feed.xml"],
]

export default function Footer() {
  return (
    <div className="wrap">
      <footer className="meta flex flex-wrap justify-between gap-x-8 gap-y-3 border-t py-6">
        <p>
          © {new Date().getFullYear()} {site.name}
        </p>
        <ul className="flex gap-5">
          {links.map(([name, href]) => (
            <li key={name}>
              <a href={href} className="hover:underline">
                {name}
              </a>
            </li>
          ))}
        </ul>
      </footer>
    </div>
  )
}
