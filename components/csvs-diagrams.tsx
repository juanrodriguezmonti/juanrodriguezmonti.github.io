const lanes = [
  { x: 85, name: "Researcher" },
  { x: 265, name: "Platform", note: "cannot read" },
  { x: 445, name: "Program", note: "holds the key" },
  { x: 625, name: "Public record", note: "dated by witnesses" },
]

type Step = { from: number; to: number; text: string; phase?: string }

const steps: Step[] = [
  { phase: "Seal and file", from: 0, to: 1, text: "Sealed, signed report" },
  { from: 1, to: 0, text: "Signed receipt" },
  { from: 0, to: 3, text: "Receipt, or the sealed report if the platform refuses it" },
  { phase: "Open", from: 3, to: 2, text: "The program sees it" },
  { from: 1, to: 2, text: "Sealed report" },
  { phase: "Publish, by the deadline", from: 2, to: 3, text: "Opened report" },
]

const TOP = 62
const BOTTOM = 440

/** Sequence diagram of the CSVS-v6 protocol, embedded in the article as <CSVSDiagrams /> */
export default function CSVSDiagrams() {
  let y = TOP + 8

  return (
    <figure className="overflow-x-auto border-y py-5" tabIndex={0} aria-label="Diagram of the CSVS protocol">
      <svg viewBox="0 0 710 520" className="w-full min-w-[38rem]" fontSize="14" fill="currentColor" role="img">
        <title>
          The researcher seals the report and sends it to the platform, which returns a receipt. The receipt goes to the
          public record. The program opens the report privately and publishes it by the deadline. Then anyone can verify.
        </title>
        <defs>
          <marker id="csvs-arrow" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="8" markerHeight="8" orient="auto">
            <path d="M0 0 8 4 0 8z" />
          </marker>
        </defs>

        {lanes.map(({ x, name, note }) => (
          <g key={name} textAnchor="middle">
            <text x={x} y={18} fontWeight="700" fontSize="15">
              {name}
            </text>
            {note && (
              <text x={x} y={37} fontSize="13" className="fill-muted-foreground">
                {note}
              </text>
            )}
            <line x1={x} x2={x} y1={TOP - 12} y2={BOTTOM} className="stroke-border" strokeWidth="1.5" />
          </g>
        ))}

        {steps.map(({ from, to, text, phase }) => {
          if (phase) y += 26
          const phaseY = y
          y += phase ? 38 : 44
          const [x1, x2] = [lanes[from].x, lanes[to].x]
          const direction = Math.sign(x2 - x1)
          return (
            <g key={text}>
              {phase && (
                <text x={0} y={phaseY} fontWeight="700" className="fill-primary" {...halo}>
                  {phase}
                </text>
              )}
              <line
                x1={x1 + 3 * direction}
                x2={x2 - 3 * direction}
                y1={y}
                y2={y}
                stroke="currentColor"
                strokeWidth="1.5"
                markerEnd="url(#csvs-arrow)"
              />
              <text x={(x1 + x2) / 2} y={y - 8} textAnchor="middle" {...halo}>
                {text}
              </text>
            </g>
          )
        })}

        <rect x="0.75" y={BOTTOM + 12} width="708.5" height="58" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <text x="355" y={BOTTOM + 36} textAnchor="middle" fontWeight="700">
          Anyone can verify the report, its author and its date
        </text>
        <text x="355" y={BOTTOM + 56} textAnchor="middle">
          If it wasn&apos;t opened in time, the public judge names who is responsible
        </text>
      </svg>
    </figure>
  )
}

/** White outline that keeps labels readable where they cross a lane */
const halo = { stroke: "white", strokeWidth: 6, paintOrder: "stroke" } as const
