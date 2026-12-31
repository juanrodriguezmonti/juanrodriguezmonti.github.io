import { ArticleBody } from "@/components/article-body"
import { slugify, splitByHeading } from "@/lib/digest-sections"

const ACTION = "**Do:**"

/** The text of an item, with what to do about it set apart */
function ItemBody({ source }: { source: string }) {
  const paragraphs = source.split(/\n{2,}/)
  const text = paragraphs.filter((paragraph) => !paragraph.startsWith(ACTION))
  const actions = paragraphs.filter((paragraph) => paragraph.startsWith(ACTION))

  return (
    <>
      <ArticleBody source={text.join("\n\n")} />
      {actions.map((action) => (
        <div key={action} className="digest-action">
          <p className="digest-action-label">What to do</p>
          <ArticleBody source={action.slice(ACTION.length).trim()} />
        </div>
      ))}
    </>
  )
}

/** An edition laid out by section (##) and item (###), with an index on top */
export function DigestBody({ source }: { source: string }) {
  const { intro, parts: sections } = splitByHeading(source, 2)

  return (
    <div className="digest">
      <ArticleBody source={intro} />

      <nav aria-label="In this edition" className="digest-index">
        <h2>In this edition</h2>
        <ol>
          {sections.map(({ title, body }) => {
            const count = splitByHeading(body, 3).parts.length
            return (
              <li key={title}>
                <a href={`#${slugify(title)}`} className="link">
                  {title}
                </a>
                {count > 0 && <span className="text-muted-foreground"> ({count})</span>}
              </li>
            )
          })}
        </ol>
      </nav>

      {sections.map(({ title, body }) => {
        const { intro: lead, parts: items } = splitByHeading(body, 3)
        return (
          <section key={title} id={slugify(title)} className="digest-section">
            <h2>{title}</h2>
            {lead && <ArticleBody source={lead} />}
            {items.map((item) => (
              <article key={item.title} className="digest-item">
                <div className="digest-item-title">
                  <ArticleBody source={`### ${item.title}`} />
                </div>
                <ItemBody source={item.body} />
              </article>
            ))}
          </section>
        )
      })}
    </div>
  )
}
