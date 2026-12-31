'use client'

import { useState, type ReactNode } from 'react'

/* Figures for "How LLMs Work". White page, near-black, greys, one accent. */

function Figure({ label, caption, children }: { label: string; caption: ReactNode; children: ReactNode }) {
  return (
    <figure className="border-y py-5 text-base leading-snug" aria-label={label}>
      {children}
      <figcaption className="meta mt-4">{caption}</figcaption>
    </figure>
  )
}

function Choice({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`border px-3 py-1.5 ${pressed ? 'border-foreground bg-foreground text-background' : 'bg-background'}`}
    >
      {children}
    </button>
  )
}

function Slider({
  label,
  min,
  max,
  step = 1,
  value,
  onChange,
  show,
}: {
  label: string
  min: number
  max: number
  step?: number
  value: number
  onChange: (v: number) => void
  show?: string
}) {
  return (
    <label className="block">
      <span className="flex justify-between gap-3">
        <span>{label}</span>
        <strong className="tabular-nums">{show ?? value}</strong>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 w-full accent-[hsl(var(--primary))]"
      />
    </label>
  )
}

/** Horizontal bar with its label and value, readable at any width */
function Bar({ name, value, text, strong }: { name: string; value: number; text: string; strong?: boolean }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr_4.25rem] items-center gap-2">
      <span className={`truncate ${strong ? 'font-bold' : ''}`}>{name}</span>
      <span className="h-3 bg-muted" aria-hidden="true">
        <span
          className={`block h-full ${strong ? 'bg-primary' : 'bg-foreground/60'}`}
          style={{ width: `${Math.min(100, value * 100).toFixed(2)}%` }}
        />
      </span>
      <span className={`text-right tabular-nums ${strong ? 'font-bold' : ''}`}>{text}</span>
    </div>
  )
}

const percent = (p: number) =>
  p > 0 && p < 0.001 ? '<0.1%' : p < 1 && p > 0.999 ? '>99.9%' : `${(p * 100).toFixed(1)}%`

function softmax(scores: number[], temperature = 1) {
  const top = Math.max(...scores)
  const exp = scores.map((s) => Math.exp((s - top) / temperature))
  const total = exp.reduce((a, b) => a + b, 0)
  return exp.map((e) => e / total)
}

/* 1. The loop */

const stages: [string, string, string][] = [
  ['Text', '"The capital of France is"', 'the context: everything the model can see'],
  ['Tokens', 'The · capital · of · France · is', 'pieces of text, each with an integer ID'],
  ['Vectors', 'one long list of numbers per token', 'looked up in a learned table'],
  ['Layers, repeated N times', 'attention (positions exchange information), then MLP (each position computes)', 'N is 61 in DeepSeek-V3, 126 in Llama 3 405B'],
  ['Probabilities', 'Paris 89% · a 5% · located 3% · …', 'one number for every token in the vocabulary'],
  ['Pick one', '"Paris"', 'drawn according to those probabilities'],
]

export function LlmPipeline() {
  return (
    <Figure
      label="The generation loop of a language model"
      caption="Read from top to bottom, then back to the top: the chosen token is appended to the text and everything runs again. The example probabilities are illustrative."
    >
      <ol className="!list-none !pl-0">
        {stages.map(([name, example, note], i) => (
          <li key={name} className="!my-0">
            <div
              className={`grid gap-x-4 border px-3 py-2 sm:grid-cols-[11rem_1fr] ${i === 3 ? 'border-2 border-primary' : ''}`}
            >
              <strong>{name}</strong>
              <span>
                {example}
                <span className="meta block">{note}</span>
              </span>
            </div>
            {i < stages.length - 1 && (
              <div className="text-center leading-none" aria-hidden="true">
                ↓
              </div>
            )}
          </li>
        ))}
      </ol>
      <p className="mt-2 border-t-2 border-dashed border-primary pt-2 text-center font-bold text-primary">
        ↑ append &quot;Paris&quot; to the text and run the whole thing again
      </p>
    </Figure>
  )
}

/* 2. Attention */

const sentence = (word: string) => [
  'The', 'trophy', 'doesn’t', 'fit', 'in', 'the', 'suitcase', 'because', 'it', 'is', 'too', word, '.',
  'What', 'is', 'too', word, '?', 'The',
]
const IT = 8

/** Invented query-key scores for two positions; every token not listed scores 0 */
function scores(looker: 'it' | 'last', word: 'big' | 'small'): Record<number, number> {
  if (looker === 'it') return { 1: 2.6, 6: 2.6, [IT]: 1.2, 7: 0.5 }
  return word === 'big'
    ? { 1: 4.2, 6: 1.9, [IT]: 1.6, 11: 2.4, 16: 2.8 }
    : { 1: 1.9, 6: 4.2, [IT]: 1.6, 11: 2.4, 16: 2.8 }
}

export function LlmAttention() {
  const [word, setWord] = useState<'big' | 'small'>('big')
  const [looker, setLooker] = useState<'it' | 'last'>('last')
  const tokens = sentence(word)
  const from = looker === 'it' ? IT : tokens.length - 1
  const table = scores(looker, word)
  // causal mask: positions after the looking one get a score of minus infinity
  const weights = softmax(tokens.map((_, i) => (i > from ? -Infinity : (table[i] ?? 0))))
  const answer = word === 'big' ? 'trophy' : 'suitcase'

  return (
    <Figure
      label="Which earlier tokens a position attends to"
      caption="Illustrative scores, real softmax and real causal mask. From “it”, changing big to small changes nothing, because that word is still in the future. From the final position it moves the weight from one noun to the other."
    >
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Adjective in the sentence">
          <span>Word:</span>
          {(['big', 'small'] as const).map((w) => (
            <Choice key={w} pressed={word === w} onClick={() => setWord(w)}>
              {w}
            </Choice>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Position that is looking">
          <span>Looking from:</span>
          <Choice pressed={looker === 'it'} onClick={() => setLooker('it')}>
            “it”
          </Choice>
          <Choice pressed={looker === 'last'} onClick={() => setLooker('last')}>
            final “The”
          </Choice>
        </div>
      </div>

      <div className="mt-4" data-testid="weights">
        {tokens.map((token, i) => (
          <div
            key={i}
            data-weight={weights[i].toFixed(4)}
            className={`grid grid-cols-[6.5rem_1fr_4.25rem] items-center gap-2 py-px ${
              i === from ? 'border-y border-primary' : ''
            }`}
          >
            <span className={i === from ? 'font-bold text-primary' : i > from ? 'text-muted-foreground line-through' : ''}>
              {token}
            </span>
            {i > from ? (
              <span className="col-span-2 border-t border-dashed text-sm text-muted-foreground">masked</span>
            ) : (
              <>
                <span aria-hidden="true">
                  <span className="block h-3 bg-primary" style={{ width: `${(weights[i] * 100).toFixed(2)}%` }} />
                </span>
                <span className="text-right tabular-nums">{percent(weights[i])}</span>
              </>
            )}
          </div>
        ))}
      </div>

      <p className="mt-3" aria-live="polite">
        {looker === 'it'
          ? 'From “it”, the two nouns tie. The reference cannot be settled at this position.'
          : `From the final position, most weight falls on “${answer}”, so the likely next word is “${answer}”.`}
      </p>
    </Figure>
  )
}

/* 3. Sampling */

const candidates: [string, number][] = [
  ['Paris', 6],
  ['a', 3.2],
  ['located', 2.6],
  ['the', 2.2],
  ['Lyon', 1.2],
]

export function LlmSampling() {
  const [t, setT] = useState(1)
  const [draws, setDraws] = useState<string[]>([])
  const probs = softmax(candidates.map(([, z]) => z), t)

  function sample() {
    const next: string[] = []
    for (let n = 0; n < 10; n++) {
      let r = Math.random()
      let i = 0
      while (i < probs.length - 1 && r > probs[i]) r -= probs[i++]
      next.push(candidates[i][0])
    }
    setDraws(next)
  }

  return (
    <Figure
      label="Softmax with a temperature control"
      caption="The logits are illustrative and limited to five candidates; the softmax is computed exactly. Low temperature concentrates everything on the top token. High temperature spreads it out."
    >
      <p className="mb-3">
        Next token after <strong>“The capital of France is”</strong>
      </p>
      <Slider
        label="Temperature"
        min={0.1}
        max={3}
        step={0.1}
        value={t}
        show={t.toFixed(1)}
        onChange={(v) => {
          setT(v)
          setDraws([])
        }}
      />
      <div className="mt-3 space-y-1" data-testid="probs">
        {candidates.map(([name, z], i) => (
          <Bar key={name} name={`${name} (${z.toFixed(1)})`} value={probs[i]} text={percent(probs[i])} strong={i === 0} />
        ))}
      </div>
      <p className="meta mt-2">In brackets, the logit of each candidate.</p>
      <button type="button" onClick={sample} className="mt-3 border border-foreground px-3 py-1.5">
        Draw 10 tokens
      </button>
      <p className="mt-2 min-h-[2.75em]" aria-live="polite" data-testid="draws">
        {draws.join(' · ')}
      </p>
    </Figure>
  )
}

/* 4. Modular addition as rotation */

const P = 23
const FREQS = [1, 4, 7]
const R = 92
const at = (turn: number, r: number) => {
  const a = 2 * Math.PI * turn - Math.PI / 2
  return [+(150 + r * Math.cos(a)).toFixed(2), +(140 + r * Math.sin(a)).toFixed(2)]
}

export function LlmClock() {
  const [a, setA] = useState(15)
  const [b, setB] = useState(12)
  const [k, setK] = useState(1)
  const sum = (a + b) % P
  const score = Array.from({ length: P }, (_, c) =>
    FREQS.reduce((total, f) => total + Math.cos((2 * Math.PI * f * (a + b - c)) / P), 0),
  )
  const best = score.indexOf(Math.max(...score))
  const turnA = ((k * a) % P) / P
  const turnSum = ((k * (a + b)) % P) / P

  return (
    <Figure
      label="Modular addition computed by rotating around a clock"
      caption="Adding is rotating: turn by a, then turn further by b. The bars score every candidate by how well its angle matches, summed over three speeds. At a single speed, neighbouring answers come close; adding three speeds leaves the correct one well ahead. Computed live, with p = 23 where the paper used 113."
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Slider label="a" min={0} max={P - 1} value={a} onChange={setA} />
        <Slider label="b" min={0} max={P - 1} value={b} onChange={setB} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="Rotation speed shown on the clock">
        <span>Speed shown:</span>
        {FREQS.map((f) => (
          <Choice key={f} pressed={k === f} onClick={() => setK(f)}>
            ×{f}
          </Choice>
        ))}
      </div>

      <svg viewBox="0 0 300 280" className="mx-auto mt-3 block w-full max-w-[22rem]" fontSize="14" fill="currentColor" role="img">
        <title>{`Clock with ${P} positions. ${a} plus ${b} modulo ${P} is ${sum}.`}</title>
        <circle cx="150" cy="140" r={R} fill="none" className="stroke-border" strokeWidth="1.5" />
        {Array.from({ length: P }, (_, c) => {
          const turn = ((k * c) % P) / P
          const [x, y] = at(turn, R + 17)
          const [dx, dy] = at(turn, R)
          return (
            <g key={c}>
              <circle cx={dx} cy={dy} r={c === sum ? 5 : 2} className={c === sum ? 'fill-primary' : ''} />
              <text x={x} y={y + 5} textAnchor="middle" className={c === sum ? 'fill-primary font-bold' : ''}>
                {c}
              </text>
            </g>
          )
        })}
        {([
          [turnA, '4 4', 'a'],
          [turnSum, undefined, 'a + b'],
        ] as const).map(([turn, dash, name]) => {
          const [x, y] = at(turn, R - 7)
          return (
            <line
              key={name}
              x1="150"
              y1="140"
              x2={x}
              y2={y}
              className={name === 'a' ? 'stroke-foreground' : 'stroke-primary'}
              strokeWidth={name === 'a' ? 1.5 : 3}
              strokeDasharray={dash}
            />
          )
        })}
      </svg>
      <p className="meta text-center">Dashed hand: angle of a. Solid hand: after turning further by b.</p>

      <div className="mt-4 flex h-28 items-end gap-px border-b" aria-hidden="true">
        {score.map((s, c) => (
          <span
            key={c}
            className={`flex-1 ${c === best ? 'bg-primary' : 'bg-foreground/40'}`}
            style={{ height: `${(((s + 3) / 6) * 100).toFixed(2)}%` }}
          />
        ))}
      </div>
      <div className="meta flex justify-between" aria-hidden="true">
        <span>c = 0</span>
        <span>score of each candidate c</span>
        <span>c = {P - 1}</span>
      </div>
      <p className="mt-2 text-center" aria-live="polite" data-testid="clock-result">
        Highest score at c = <strong>{best}</strong>. Check: ({a} + {b}) mod {P} = {sum}.
      </p>
    </Figure>
  )
}

/* 5. Two paths for 36 + 59 */

function Box({ children, accent }: { children: ReactNode; accent?: boolean }) {
  return <div className={`border px-3 py-2 text-center ${accent ? 'border-2 border-primary' : ''}`}>{children}</div>
}

export function LlmAddition() {
  return (
    <Figure
      label="Two parallel paths inside a model adding 36 and 59"
      caption="A rough path and an exact last-digit path run side by side and are combined at the end. Simplified from Anthropic’s attribution graph for Claude 3.5 Haiku. The model’s own description, carrying the one, matches neither path."
    >
      <Box>
        <strong>36 + 59 =</strong>
      </Box>
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          ['Rough size', ['add something near 36 to something near 60', 'the sum is near 92']],
          ['Exact last digit', ['one number ends in 6, the other in 9', 'the sum ends in 5']],
        ].map(([title, steps]) => (
          <div key={title as string} className="flex flex-col">
            <div className="py-1 text-center">↓</div>
            <p className="text-center font-bold">{title}</p>
            <Box>{(steps as string[])[0]}</Box>
            <div className="py-1 text-center">↓</div>
            <Box>{(steps as string[])[1]}</Box>
          </div>
        ))}
      </div>
      <div className="py-1 text-center">↓ both paths feed the answer ↓</div>
      <Box accent>
        <strong>95</strong>
      </Box>
      <div className="mt-4 border border-dashed px-3 py-2">
        <span className="meta block">What the model says when asked how it did it</span>
        “I added the ones (6+9=15), carried the 1, then added the tens (3+5+1=9), resulting in 95.”
      </div>
    </Figure>
  )
}

/* 6. Scratchpad */

function steps(x: number, y: number) {
  const tens = Math.floor(y / 10)
  const ones = y % 10
  const first = x * ones
  const second = x * tens * 10
  return [
    { task: `Split ${y} into tens and ones.`, out: `${y} = ${tens * 10} + ${ones}.` },
    { task: `One small product: ${x} × ${ones}.`, out: `${x} × ${ones} = ${first}.` },
    { task: `Another: ${x} × ${tens * 10}.`, out: `${x} × ${tens * 10} = ${second}.` },
    { task: `Add two numbers already on the page: ${second} + ${first}.`, out: `${second} + ${first} = ${second + first}.` },
    { task: 'Copy the result into an answer.', out: `So ${x} × ${y} = ${second + first}.` },
  ]
}

export function LlmScratchpad() {
  const [x, setX] = useState(47)
  const [y, setY] = useState(86)
  const [step, setStep] = useState(1)
  const all = steps(x, y)

  return (
    <Figure
      label="Step by step multiplication where each result is written into the context"
      caption="Each pass reads what is in the box and has to produce only the next line. Real models write many tokens per line, each from its own pass; a line per step is a simplification."
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Slider label="First number" min={12} max={99} value={x} onChange={(v) => (setX(v), setStep(0))} />
        <Slider label="Second number" min={12} max={99} value={y} onChange={(v) => (setY(v), setStep(0))} />
      </div>

      <p className="meta mt-4">In the context now</p>
      <div className="min-h-[11.5rem] border px-3 py-2 font-mono text-sm" data-testid="context">
        <p>
          Question: what is {x} × {y}?
        </p>
        {all.slice(0, step).map((s) => (
          <p key={s.out} className="mt-1">
            {s.out}
          </p>
        ))}
      </div>

      <div className="mt-3 min-h-[6em] border-l-4 border-primary pl-3" aria-live="polite">
        {step < all.length ? (
          <>
            <p>
              <strong>This pass must work out:</strong> {all[step].task}
            </p>
            <p>
              <strong>It appends:</strong> <span className="font-mono text-sm">{all[step].out}</span>
            </p>
          </>
        ) : (
          <p>
            <strong>Done.</strong> No single step needed more than a small product or one addition.
          </p>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)} className="border px-3 py-1.5 disabled:opacity-40">
          Back
        </button>
        <button
          type="button"
          disabled={step === all.length}
          onClick={() => setStep(step + 1)}
          className="border border-foreground bg-foreground px-3 py-1.5 text-background disabled:opacity-40"
        >
          Run next pass
        </button>
        <button type="button" onClick={() => setStep(0)} className="border px-3 py-1.5">
          Restart
        </button>
      </div>
    </Figure>
  )
}

/* 7. Reinforcement learning loop */

export function LlmRl() {
  const loop: [string, string][] = [
    ['1. Problem', 'one whose answer can be checked by rule'],
    ['2. Many attempts', 'the current model writes several full solutions'],
    ['3. Check', 'final answer equal? tests pass? A program decides, not a judge of style'],
    ['4. Update', 'change the weights so attempts that passed become more likely, the others less'],
  ]
  return (
    <Figure
      label="Reinforcement learning with verifiable rewards"
      caption="The check looks only at the outcome. Whatever habits lead to passing attempts, such as re-checking, get reinforced; so does any shortcut that fools the check."
    >
      <ol className="!list-none !pl-0">
        {loop.map(([name, text], i) => (
          <li key={name} className="!my-0">
            <div className={`border px-3 py-2 ${i === 2 ? 'border-2 border-primary' : ''}`}>
              <strong className="block">{name}</strong>
              {text}
              {i === 1 && (
                <span className="mt-2 grid grid-cols-3 gap-2 text-center text-sm">
                  <span className="border px-1 py-1">attempt A: wrong</span>
                  <span className="border-2 border-foreground px-1 py-1 font-bold">attempt B: right</span>
                  <span className="border px-1 py-1">attempt C: wrong</span>
                </span>
              )}
            </div>
            {i < loop.length - 1 && (
              <div className="text-center leading-none" aria-hidden="true">
                ↓
              </div>
            )}
          </li>
        ))}
      </ol>
      <p className="mt-2 border-t-2 border-dashed border-primary pt-2 text-center font-bold text-primary">
        ↑ back to 1 with another problem and the updated model
      </p>
    </Figure>
  )
}

/* 8. Voting versus checking */

/** P(more than half of n attempts are right), n odd, two possible answers */
function majority(p: number, n: number) {
  let term = Math.pow(1 - p, n) // C(n,0) p^0 (1-p)^n
  let total = 0
  for (let k = 1; k <= n; k++) {
    term *= ((n - k + 1) / k) * (p / (1 - p))
    if (k > n / 2) total += term
  }
  return n === 1 ? p : total
}
const anyRight = (p: number, n: number) => 1 - Math.pow(1 - p, n)

const MAX_N = 101
const px = (n: number) => 40 + ((n - 1) / (MAX_N - 1)) * 280
const py = (p: number) => 180 - p * 165
const path = (f: (n: number) => number) =>
  Array.from({ length: (MAX_N + 1) / 2 }, (_, i) => 2 * i + 1)
    .map((n, i) => `${i ? 'L' : 'M'}${px(n).toFixed(1)} ${py(f(n)).toFixed(1)}`)
    .join('')

export function LlmVoting() {
  const [percentRight, setPercent] = useState(40)
  const [n, setN] = useState(15)
  const p = percentRight / 100
  const vote = majority(p, n)
  const found = anyRight(p, n)

  return (
    <Figure
      label="Majority voting compared with having a checker"
      caption="Exact values for independent attempts and only two possible answers. Below 50% per attempt, voting converges on the wrong answer while a checker still converges on the right one. Real attempts are correlated, so real gains are smaller."
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Slider label="One attempt is right" min={5} max={95} step={1} value={percentRight} show={`${percentRight}%`} onChange={setPercent} />
        <Slider label="Number of attempts" min={1} max={MAX_N} step={2} value={n} onChange={setN} />
      </div>
      <div className="mt-4 space-y-1" data-testid="voting">
        <Bar name="One try" value={p} text={percent(p)} />
        <Bar name="Majority vote" value={vote} text={percent(vote)} />
        <Bar name="With checker" value={found} text={percent(found)} strong />
      </div>

      <svg viewBox="0 0 340 222" className="mx-auto mt-4 block w-full max-w-[30rem]" fontSize="13" fill="currentColor" role="img">
        <title>{`Success probability against number of attempts. With ${percentRight}% per attempt and ${n} attempts, voting gives ${percent(vote)} and a checker gives ${percent(found)}.`}</title>
        {[0, 0.5, 1].map((v) => (
          <g key={v}>
            <line x1="40" x2="320" y1={py(v)} y2={py(v)} className="stroke-border" />
            <text x="34" y={py(v) + 4} textAnchor="end">
              {v * 100}%
            </text>
          </g>
        ))}
        {[1, 51, 101].map((v) => (
          <text key={v} x={px(v)} y="198" textAnchor="middle">
            {v}
          </text>
        ))}
        <text x="180" y="216" textAnchor="middle">
          attempts
        </text>
        <line x1={px(n)} x2={px(n)} y1={py(1)} y2={py(0)} className="stroke-foreground" strokeDasharray="2 3" />
        <path d={path((m) => anyRight(p, m))} fill="none" className="stroke-primary" strokeWidth="3" />
        <path d={path((m) => majority(p, m))} fill="none" className="stroke-foreground" strokeWidth="1.5" strokeDasharray="6 4" />
        <circle cx={px(n)} cy={py(found)} r="4" className="fill-primary" />
        <circle cx={px(n)} cy={py(vote)} r="4" />
      </svg>
      <p className="meta text-center">Solid thick line: with checker. Dashed line: majority vote.</p>
    </Figure>
  )
}
