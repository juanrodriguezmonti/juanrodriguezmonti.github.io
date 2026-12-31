type Part = { title: string; body: string }

/** Splits Markdown at the headings of one level. Digests have no code blocks, so a line starting with # is a heading. */
export function splitByHeading(source: string, level: 2 | 3): { intro: string; parts: Part[] } {
  const [intro, ...rest] = source.split(new RegExp(`^${"#".repeat(level)} +(.+)$`, "m"))
  const parts: Part[] = []
  for (let i = 0; i < rest.length; i += 2) parts.push({ title: rest[i].trim(), body: rest[i + 1].trim() })
  return { intro: intro.trim(), parts }
}

export function slugify(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}
