'use client'

import { useState, type ReactNode } from 'react'
import { FigurePlayer } from '@/components/figure-player'

/* Animations for "How LLMs Work". White page, near-black, greys, one accent. */

/* ------------------------------------------------------------------ shared */

function Figure({ title, caption, children }: { title: string; caption: ReactNode; children: ReactNode }) {
  return (
    <figure className="border-y py-5" aria-label={title}>
      <p className="mb-4 font-bold">{title}</p>
      {children}
      <figcaption className="mt-4 text-sm text-muted-foreground">{caption}</figcaption>
    </figure>
  )
}

/** Two layouts of one drawing: narrow for phones, wide from 768px up. Neither is scaled much, so text stays legible. */
function Drawing({
  label,
  narrow,
  wide,
  children,
}: {
  label: string
  narrow: [number, number]
  wide: [number, number]
  children: (wide: boolean, width: number) => ReactNode
}) {
  return (
    <>
      {([false, true] as const).map((isWide) => {
        const [w, h] = isWide ? wide : narrow
        return (
          <svg
            key={String(isWide)}
            viewBox={`0 0 ${w} ${h}`}
            className={`mx-auto h-auto w-full ${isWide ? 'hidden md:block' : 'block md:hidden'}`}
            style={{ maxWidth: isWide ? w : 420 }}
            fontSize={isWide ? 14 : 13}
            fill="currentColor"
            role="img"
            aria-label={label}
          >
            {children(isWide, w)}
          </svg>
        )
      })}
    </>
  )
}

const MOVE = 'transition-[transform,opacity] duration-500 ease-in-out motion-reduce:transition-none'

/** A group that glides to its position and fades */
function G({ x = 0, y = 0, o = 1, children }: { x?: number; y?: number; o?: number; children: ReactNode }) {
  return (
    <g className={MOVE} style={{ transform: `translate(${x}px, ${y}px)`, opacity: o }}>
      {children}
    </g>
  )
}

/** A bar that grows from its left end */
function Grow({ x, y, w, h, k, className = '' }: { x: number; y: number; w: number; h: number; k: number; className?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} className={`${MOVE} ${className}`} style={{ transform: `scaleX(${Math.max(0, k).toFixed(4)})` }} />
    </g>
  )
}

const BOX = 'fill-background stroke-foreground'
const HOT = 'fill-background stroke-primary'
const FAINT = 'fill-none stroke-border'

/** Straight arrow with its head at (x2, y2) */
function Arrow({ x1, y1, x2, y2, hot, dashed }: { x1: number; y1: number; x2: number; y2: number; hot?: boolean; dashed?: boolean }) {
  const a = Math.atan2(y2 - y1, x2 - x1)
  const head = [-0.45, 0.45]
    .map((d) => `${(x2 - 8 * Math.cos(a + d)).toFixed(1)},${(y2 - 8 * Math.sin(a + d)).toFixed(1)}`)
    .join(' ')
  return (
    <g className={hot ? 'stroke-primary text-primary' : 'stroke-foreground'}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={hot ? 2.5 : 1.5} strokeDasharray={dashed ? '5 4' : undefined} fill="none" />
      <polygon points={`${x2},${y2} ${head}`} fill="currentColor" stroke="none" />
    </g>
  )
}

const Tick = ({ x, y }: { x: number; y: number }) => (
  <path d={`M${x - 6} ${y}l4 5l8 -10`} fill="none" className="stroke-foreground" strokeWidth="2.5" />
)
const Cross = ({ x, y, r = 6 }: { x: number; y: number; r?: number }) => (
  <path d={`M${x - r} ${y - r}l${2 * r} ${2 * r}M${x + r} ${y - r}l${-2 * r} ${2 * r}`} fill="none" className="stroke-primary" strokeWidth="2.5" />
)

/** Exponent that is a real tspan, not a Unicode superscript */
const Pow = ({ n }: { n: string }) => (
  <>
    <tspan dy="-0.45em" fontSize="85%">
      {n}
    </tspan>
    <tspan dy="0.38em">&#8203;</tspan>
  </>
)

/* ------------------------------------------------------------ 1. the loop */

const PROMPT = ['The', 'capital', 'of', 'France', 'is']
const ROUNDS: [string, number][][] = [
  [['Paris', 0.89], ['a', 0.05], ['located', 0.03]],
  [[',', 0.55], ['.', 0.35], ['and', 0.05]],
  [['which', 0.62], ['a', 0.14], ['home', 0.08]],
]

export function LlmLoop() {
  const captions = [
    'The text so far goes into the model.',
    'Out comes a score for every possible next piece; three are shown.',
    'One piece is picked.',
    'It is glued to the end of the text.',
    'The longer text goes in again, and new candidates come out.',
    'One is picked and appended.',
    'Again: the whole text goes in, including what the model just wrote.',
    'Three turns, three new pieces: each output became part of the next input.',
  ]
  return (
    <Figure
      title="Each output becomes part of the next input"
      caption="Notice that the model adds one piece per run and then reads its own output. The candidates and percentages are illustrative."
    >
      <FigurePlayer label="The generation loop" steps={captions} ms={1700}>
        {(step) => {
          const round = step <= 3 ? 0 : step <= 5 ? 1 : 2
          const picked = step === 2
          const appended = step >= 7 ? 3 : step >= 5 ? 2 : step >= 3 ? 1 : 0
          const tokens = [...PROMPT, ...ROUNDS.map((r) => r[0][0])]
          return (
            <Drawing label="A strip of text goes into a model; one candidate is appended to the strip" narrow={[330, 262]} wide={[640, 262]}>
              {(wide, W) => {
                const unit = wide ? 8.5 : 7
                const widths = tokens.map((t) => Math.max(16, t.length * unit + (wide ? 16 : 6)))
                const gap = wide ? 6 : 3
                const total = widths.reduce((a, b) => a + b + gap, -gap)
                const xs = widths.map((_, i) => (W - total) / 2 + widths.slice(0, i).reduce((a, b) => a + b + gap, 0))
                const barMax = wide ? 280 : 150
                const barX = W / 2 - barMax / 2 + 14
                return (
                  <>
                    <text x="2" y="14" className="fill-muted-foreground">
                      the text so far
                    </text>
                    <rect x="1" y="22" width={W - 2} height="40" className={FAINT} />
                    {tokens.map((t, i) => {
                      const isNew = i >= PROMPT.length
                      const k = i - PROMPT.length
                      const here = !isNew || k < appended
                      // before it is picked, the new piece waits on its bar below
                      const waiting = isNew && !here
                      const x = waiting ? barX - 6 - widths[i] : xs[i]
                      const y = waiting ? 169 : 28
                      return (
                        <G key={i} x={x} y={y} o={here ? 1 : k === round && picked ? 1 : 0}>
                          <rect width={widths[i]} height="28" className={isNew ? HOT : BOX} strokeWidth={isNew ? 2 : 1} />
                          <text x={widths[i] / 2} y="19" textAnchor="middle" className={isNew ? 'fill-primary font-bold' : ''}>
                            {t}
                          </text>
                        </G>
                      )
                    })}
                    <Arrow x1={W / 2} y1={64} x2={W / 2} y2={92} hot={[0, 1, 4, 6].includes(step)} />
                    <rect x={W / 2 - 80} y="94" width="160" height="38" className={BOX} strokeWidth="3" />
                    <text x={W / 2} y="118" textAnchor="middle" className="font-bold">
                      model
                    </text>
                    <Arrow x1={W / 2} y1={134} x2={W / 2} y2={160} hot={[1, 4, 6].includes(step)} />
                    {ROUNDS[round].map(([name, p], i) => (
                      <G key={i} y={172 + i * 30} o={step === 0 ? 0 : 1}>
                        <text
                          x={barX - 10}
                          y="15"
                          textAnchor="end"
                          className={i === 0 && appended > round ? 'fill-primary font-bold' : ''}
                          style={{ opacity: i === 0 && picked && step < 3 + round * 2 ? 0 : 1 }}
                        >
                          {name}
                        </text>
                        <Grow x={barX} y={3} w={barMax} h={16} k={step === 0 ? 0 : p} className={i === 0 ? 'fill-primary' : 'fill-muted-foreground'} />
                        <text x={barX + barMax * p + 6} y="16">
                          {Math.round(p * 100)}%
                        </text>
                      </G>
                    ))}
                  </>
                )
              }}
            </Drawing>
          )
        }}
      </FigurePlayer>
    </Figure>
  )
}

/* -------------------------------------------------- 2. byte pair encoding */

const CORPUS: [string, number][] = [
  ['low', 5],
  ['lower', 2],
  ['lowest', 3],
  ['newer', 6],
  ['newest', 4],
]

type Merge = { a: string; b: string; count: number }

/** Byte pair encoding: repeatedly merge the most frequent adjacent pair (ties: first seen) */
function bpe(merges: number) {
  let words = CORPUS.map(([w]) => w.split(''))
  const states = [words]
  const done: Merge[] = []
  for (let m = 0; m < merges; m++) {
    const counts = new Map<string, Merge>()
    words.forEach((parts, w) => {
      for (let i = 0; i + 1 < parts.length; i++) {
        const key = `${parts[i]} ${parts[i + 1]}`
        const entry = counts.get(key) ?? { a: parts[i], b: parts[i + 1], count: 0 }
        entry.count += CORPUS[w][1]
        counts.set(key, entry)
      }
    })
    const best = [...counts.values()].reduce((x, y) => (y.count > x.count ? y : x))
    words = words.map((parts) => {
      const out: string[] = []
      for (let i = 0; i < parts.length; i++) {
        if (parts[i] === best.a && parts[i + 1] === best.b) {
          out.push(best.a + best.b)
          i++
        } else out.push(parts[i])
      }
      return out
    })
    done.push(best)
    states.push(words)
  }
  return { states, done }
}

const BPE = bpe(6)
const LETTERS = [...new Set(CORPUS.flatMap(([w]) => w.split('')))]

export function LlmBpe() {
  const captions = [
    'Start with single letters. The number says how often each word occurs.',
    ...BPE.done.map((m) => `Most frequent neighbours: "${m.a}" + "${m.b}", seen ${m.count} times. Join them everywhere.`),
  ]
  return (
    <Figure
      title="Tokens: frequent neighbours get glued together"
      caption="Notice that frequent fragments become single pieces, and each merge adds one entry to the vocabulary. Merges and counts are computed on this tiny made-up corpus."
    >
      <FigurePlayer label="Byte pair encoding merges" steps={captions} ms={2000}>
        {(step) => (
          <Drawing label="Five words made of letter tiles that join step by step, and the growing vocabulary" narrow={[330, 342]} wide={[640, 208]}>
            {(wide) => {
              const words = BPE.states[step]
              const cell = wide ? 30 : 26
              const merged = step ? BPE.done[step - 1].a + BPE.done[step - 1].b : ''
              const vocabX = wide ? 330 : 2
              const vocabY = wide ? 4 : 204
              const vocab = [...LETTERS, ...BPE.done.map((m) => m.a + m.b)]
              return (
                <>
                  {words.map((parts, w) => {
                    let token = 0
                    let used = 0
                    const letters = CORPUS[w][0].split('').map((ch, i) => {
                      const part = parts[token]
                      const first = used === 0
                      const last = used === part.length - 1
                      const x = i * cell + token * 8
                      const hot = part === merged
                      if (last) {
                        token++
                        used = 0
                      } else used++
                      return { ch, x, first, last, hot }
                    })
                    return (
                      <g key={w} transform={`translate(0 ${6 + w * 38})`}>
                        <text x="30" y="19" textAnchor="end" className="fill-muted-foreground">
                          {CORPUS[w][1]}×
                        </text>
                        {letters.map((l, i) => (
                          <G key={i} x={40 + l.x}>
                            <rect width={cell} height="28" className={`fill-primary ${MOVE}`} style={{ opacity: l.hot ? 0.14 : 0 }} />
                            <path d={`M0 0H${cell}M0 28H${cell}`} className={l.hot ? 'stroke-primary' : 'stroke-foreground'} strokeWidth="1.5" />
                            {(['first', 'last'] as const).map((side) => (
                              <line
                                key={side}
                                x1={side === 'first' ? 0 : cell}
                                x2={side === 'first' ? 0 : cell}
                                y1="0"
                                y2="28"
                                className={`${MOVE} ${l.hot ? 'stroke-primary' : 'stroke-foreground'}`}
                                style={{ opacity: l[side] ? 1 : 0 }}
                                strokeWidth="1.5"
                              />
                            ))}
                            <text x={cell / 2} y="19" textAnchor="middle" fontSize="16">
                              {l.ch}
                            </text>
                          </G>
                        ))}
                      </g>
                    )
                  })}
                  <g transform={`translate(${vocabX} ${vocabY})`}>
                    <text y="14" className="font-bold">
                      Vocabulary: {LETTERS.length + step} pieces
                    </text>
                    {vocab.map((v, i) => {
                      const letter = i < LETTERS.length
                      const k = i - LETTERS.length
                      const x = letter ? i * 36 : (k % 3) * 100
                      const y = letter ? 26 : 66 + Math.floor(k / 3) * 36
                      const shown = letter || k < step
                      return (
                        <G key={v} x={x} y={shown ? y : y - 14} o={shown ? 1 : 0}>
                          <rect width={letter ? 30 : 88} height="28" className={k === step - 1 && !letter ? HOT : BOX} strokeWidth={k === step - 1 && !letter ? 2.5 : 1} />
                          <text x={letter ? 15 : 44} y="19" textAnchor="middle">
                            {v}
                          </text>
                        </G>
                      )
                    })}
                  </g>
                </>
              )
            }}
          </Drawing>
        )}
      </FigurePlayer>
    </Figure>
  )
}

/* ------------------------------------------------- 3. meaning as position */

const SENTENCES = {
  river: { words: ['We', 'sat', 'by', 'the', 'river', 'bank'], clue: 4 },
  loan: { words: ['The', 'loan', 'is', 'from', 'the', 'bank'], clue: 1 },
}
const MONEY: [string, number, number][] = [['money', 0.74, 0.1], ['loan', 0.9, 0.24], ['cash', 0.9, 0.38], ['account', 0.8, 0.49]]
const RIVER: [string, number, number][] = [['river', 0.12, 0.62], ['water', 0.41, 0.83], ['shore', 0.12, 0.9], ['boat', 0.34, 0.94]]

export function LlmMeaning() {
  const [mode, setMode] = useState<'river' | 'loan'>('river')
  const other = mode === 'river' ? 'loan' : 'river'
  const captions = [
    'A map of meaning: words used in similar ways sit close together.',
    `The model reads the sentence and reaches “${mode}”.`,
    '“bank” arrives. Looked up in the table, it starts at the same point in every sentence.',
    'A layer mixes in information from earlier words, and the point shifts.',
    'Further layers push it further the same way.',
    `Now “bank” sits with the ${mode === 'river' ? 'river' : 'money'} words. The other sentence sends it the other way.`,
  ]
  return (
    <Figure
      title="Meaning as position: where “bank” ends up"
      caption="Notice that the same starting point ends in different places depending on the earlier words. Illustrative: the real space has thousands of dimensions, and nobody chooses the axes."
    >
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Sentence">
        {(['river', 'loan'] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => setMode(m)}
            className={`min-h-[2.25rem] border border-foreground px-3 py-1 text-sm ${mode === m ? 'bg-foreground text-background' : ''}`}
          >
            {m === 'river' ? 'River sentence' : 'Loan sentence'}
          </button>
        ))}
      </div>
      <FigurePlayer label="Where the word bank moves" steps={captions} ms={1800}>
        {(step) => (
          <Drawing label="A two dimensional map with river words, money words and the point bank moving between them" narrow={[330, 312]} wide={[640, 352]}>
            {(wide, W) => {
              const top = 44
              const H = wide ? 300 : 260
              const px = (u: number) => 8 + u * (W - 70)
              const py = (v: number) => top + v * H
              const start = [px(0.48), py(0.52)]
              const ends = { river: [px(0.2), py(0.77)], loan: [px(0.72), py(0.19)] }
              const t = [0, 0, 0, 0.4, 0.75, 1][step]
              const at = (to: number[], k: number) => [start[0] + (to[0] - start[0]) * k, start[1] + (to[1] - start[1]) * k]
              const [bx, by] = at(ends[mode], t)
              const s = SENTENCES[mode]
              const unit = wide ? 62 : 52
              return (
                <>
                  {s.words.map((word, i) => {
                    const read = step >= 2 || (step === 1 && i <= s.clue)
                    const key = i === s.clue || word === 'bank'
                    return (
                      <g key={`${mode}${i}`} transform={`translate(${(W - s.words.length * unit) / 2 + i * unit} 4)`}>
                        <rect width={unit - 5} height="26" className={read && key ? HOT : FAINT} strokeWidth={read && key ? 2 : 1} />
                        <text x={(unit - 5) / 2} y="18" textAnchor="middle" className={read ? (key ? 'fill-primary font-bold' : '') : 'fill-muted-foreground'}>
                          {word}
                        </text>
                      </g>
                    )
                  })}
                  <rect x="1" y={top} width={W - 2} height={H + 6} className={FAINT} />
                  {[
                    [MONEY, 'loan', 'money words', 0.55, 0.035],
                    [RIVER, 'river', 'river words', 0.02, 0.52],
                  ].map(([list, m, name, u, v]) => (
                    <g key={m as string}>
                      <text x={px(u as number)} y={py(v as number) + 8} className="fill-muted-foreground font-bold">
                        {name as string}
                      </text>
                      {(list as typeof MONEY).map(([word, x, y]) => {
                        const lit = step >= 1 && m === mode && word === mode
                        return (
                          <g key={word}>
                            <circle cx={px(x)} cy={py(y)} r={lit ? 6 : 3.5} className={lit ? 'fill-primary' : ''} />
                            <text x={px(x) + 9} y={py(y) + 4} className={lit ? 'fill-primary font-bold' : ''}>
                              {word}
                            </text>
                          </g>
                        )
                      })}
                    </g>
                  ))}
                  <g className={MOVE} style={{ opacity: step >= 5 ? 1 : 0 }}>
                    <line x1={start[0]} y1={start[1]} x2={ends[other][0]} y2={ends[other][1]} className="stroke-muted-foreground" strokeDasharray="3 5" />
                    <circle cx={ends[other][0]} cy={ends[other][1]} r="7" fill="none" className="stroke-muted-foreground" strokeDasharray="3 3" />
                  </g>
                  {[0.4, 0.75, 1].map((k, i) => {
                    const a = at(ends[mode], [0, 0.4, 0.75][i])
                    const b = at(ends[mode], k)
                    return (
                      <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className={`stroke-primary ${MOVE}`} strokeWidth="2" style={{ opacity: step >= i + 3 ? 1 : 0 }} />
                    )
                  })}
                  <circle cx={start[0]} cy={start[1]} r="4" fill="none" className={`stroke-foreground ${MOVE}`} style={{ opacity: step >= 2 ? 1 : 0 }} />
                  <G x={bx} y={by} o={step >= 2 ? 1 : 0}>
                    <circle r="8" className="fill-primary" />
                    <text x="12" y="5" className="fill-primary font-bold" fontSize="16">
                      bank
                    </text>
                  </G>
                </>
              )
            }}
          </Drawing>
        )}
      </FigurePlayer>
    </Figure>
  )
}

/* ------------------------------------------------------ 4. query key value */

const QUERY = [2, 0]
const HEAD = [
  { token: 'river', key: [1.5, 0], value: [0.9, 0.1], fill: 'fill-primary' },
  { token: 'the', key: [0, 1], value: [0.1, 0.1], fill: 'fill-muted-foreground' },
  { token: 'bank', key: [0.5, 0.5], value: [0.5, 0.5], fill: '' },
]
const DOT = HEAD.map((h) => QUERY[0] * h.key[0] + QUERY[1] * h.key[1])
const SCORE = DOT.map((d) => d / Math.sqrt(QUERY.length))
const EXP = SCORE.map(Math.exp)
const WEIGHT = EXP.map((e) => e / EXP.reduce((a, b) => a + b, 0))
const RESULT = [0, 1].map((d) => HEAD.reduce((sum, h, i) => sum + WEIGHT[i] * h.value[d], 0))
const vec = (v: number[], n = 1) => `(${v.map((x) => x.toFixed(n)).join(', ')})`

export function LlmQkv() {
  const captions = [
    '“bank” asks a question (its query). Each token offers a key and a value.',
    ...HEAD.map((h, i) => `Compare the query with the key of “${h.token}”: multiply, add, scale. Score ${SCORE[i].toFixed(2)}.`),
    'Softmax turns the three scores into weights that add up to 100%.',
    'Pour: each value goes into the result in proportion to its weight.',
    `The new information for “bank” is ${vec(RESULT, 2)}, mostly taken from “river”.`,
  ]
  return (
    <Figure
      title="Attention: compare, weigh, mix"
      caption="Notice that a key that matches the query decides how much of that token’s value arrives. The vectors are made up and tiny; the dot products, the softmax and the mix are computed."
    >
      <FigurePlayer label="One attention step with numbers" steps={captions} ms={2300}>
        {(step) => (
          <Drawing label="A query compared with three keys, and three values mixed by weight into one result" narrow={[330, 400]} wide={[640, 400]}>
            {(wide, W) => {
              const col = W / 3
              const mid = (i: number) => col * i + col / 2
              const unit = col - 34 // length of a value of 1.0 inside a column
              const full = W - 70 // length of a result of 1.0
              const at = step >= 1 && step <= 3 ? step - 1 : 2
              return (
                <>
                  {HEAD.map((h, i) => (
                    <g key={h.token}>
                      <rect x={mid(i) - col / 2 + 3} y="2" width={col - 6} height="52" className={step === i + 1 ? HOT : BOX} strokeWidth={step === i + 1 ? 2.5 : 1} />
                      <text x={mid(i)} y="22" textAnchor="middle" className="font-bold">
                        {h.token}
                      </text>
                      <text x={mid(i)} y="43" textAnchor="middle">
                        key {vec(h.key)}
                      </text>
                      <g className={MOVE} style={{ opacity: step >= i + 1 ? 1 : 0 }}>
                        <text x={mid(i)} y="108" textAnchor="middle">
                          {DOT[i].toFixed(1)} ÷ √2 = <tspan className="font-bold">{SCORE[i].toFixed(2)}</tspan>
                        </text>
                      </g>
                      <rect x={mid(i) - unit / 2} y="120" width={unit} height="14" className={FAINT} />
                      <Grow x={mid(i) - unit / 2} y={120} w={unit} h={14} k={step >= 4 ? WEIGHT[i] : 0} className={h.fill} />
                      <text x={mid(i)} y="152" textAnchor="middle" className={`font-bold ${MOVE}`} style={{ opacity: step >= 4 ? 1 : 0 }}>
                        weight {(WEIGHT[i] * 100).toFixed(1)}%
                      </text>
                      <text x={mid(i)} y="182" textAnchor="middle">
                        value {vec(h.value)}
                      </text>
                      {[0, 1].map((d) => (
                        <rect key={d} x={mid(i) - unit / 2} y={190 + d * 14} width={unit * h.value[d]} height="10" fill="none" className="stroke-muted-foreground" />
                      ))}
                    </g>
                  ))}
                  <G x={mid(at)} y={60}>
                    <rect x="-52" width="104" height="26" className="fill-primary" />
                    <text y="18" textAnchor="middle" className="fill-background font-bold">
                      query {vec(QUERY, 0)}
                    </text>
                  </G>
                  <text x="2" y="248" className="font-bold">
                    result: the values, mixed by weight
                  </text>
                  {[0, 1].map((d) => (
                    <g key={d}>
                      <text x="2" y={274 + d * 44} className="fill-muted-foreground">
                        {d === 0 ? '1st' : '2nd'}
                      </text>
                      <rect x="34" y={258 + d * 44} width={full} height="24" className={FAINT} />
                      <text x={34 + full * RESULT[d] + 8} y={275 + d * 44} className={`font-bold ${MOVE}`} style={{ opacity: step >= 6 ? 1 : 0 }}>
                        {RESULT[d].toFixed(2)}
                      </text>
                    </g>
                  ))}
                  {HEAD.map((h, i) =>
                    [0, 1].map((d) => {
                      const before = HEAD.slice(0, i).reduce((sum, o, j) => sum + WEIGHT[j] * o.value[d], 0)
                      const poured = step >= 5
                      const x = poured ? 34 + full * before : mid(i) - unit / 2
                      const y = poured ? 258 + d * 44 : 190 + d * 14
                      const length = poured ? full * WEIGHT[i] * h.value[d] : unit * h.value[d]
                      return (
                        <G key={`${h.token}${d}`} x={x} y={y}>
                          <rect
                            width="100"
                            height="1"
                            className={`${MOVE} ${h.fill}`}
                            style={{ transform: `scale(${(length / 100).toFixed(4)}, ${poured ? 24 : 10})` }}
                          />
                        </G>
                      )
                    }),
                  )}
                  {HEAD.map((h, i) => (
                    <g key={h.token} transform={`translate(${34 + i * 90} 356)`}>
                      <rect width="16" height="12" className={h.fill} />
                      <text x="22" y="11">
                        from {h.token}
                      </text>
                    </g>
                  ))}
                  <text x="2" y="392" className={`fill-muted-foreground ${MOVE}`} style={{ opacity: step >= 6 ? 1 : 0 }}>
                    Mix: {WEIGHT.map((w, i) => `${w.toFixed(2)}×${vec(HEAD[i].value)}`).join(' + ')}
                  </text>
                </>
              )
            }}
          </Drawing>
        )}
      </FigurePlayer>
    </Figure>
  )
}

/* ---------------------------------------------------- 5. residual stream */

const LANES = ['river', 'the', 'bank']
const STACK = [
  'the word “bank”',
  'floor 1: from “river”',
  'floor 1: MLP adds',
  'floor 2: from “the”',
  'floor 2: MLP adds',
  'floor 3: attention adds',
  'floor 3: MLP adds',
  'floor 4: attention adds',
  'floor 4: MLP adds',
]
const FROM = [0, 1, 0, 1] // which lane attention draws from, per floor

export function LlmResidual() {
  const captions = [
    'Each token gets its own lane and a running workspace. We follow “bank”.',
    'Floor 1, attention: something arrives from another lane and is added.',
    'Floor 1, MLP: the position works on its own and adds its result.',
    'Floor 2 reads what floor 1 left, and adds more on top.',
    'Floor 3 builds on everything below it.',
    'Floor 4, the last one. The workspace now holds every contribution.',
    'No floors left. The next piece is predicted from what has piled up.',
  ]
  return (
    <Figure
      title="The MLP and depth: a workspace that climbs the floors"
      caption="Notice that nothing is replaced, only added, and that the number of floors is fixed before your question arrives. Four floors are illustrative: the article’s models have 61 and 126 layers. Real additions are lists of numbers, not labelled blocks."
    >
      <FigurePlayer label="The residual stream through four layers" steps={captions} ms={1900}>
        {(step) => (
          <Drawing label="Three lanes rising through four floors while the workspace of one lane accumulates blocks" narrow={[330, 390]} wide={[640, 390]}>
            {(wide) => {
              const lane = wide ? [90, 170, 250] : [44, 82, 120]
              const right = wide ? 300 : 148
              const stackX = wide ? 370 : 160
              const stackW = wide ? 250 : 168
              const floorY = (f: number) => 300 - f * 70 // bottom edge of floor f (0 = ground floor)
              const floors = [0, 1, 2, 2, 3, 4, 4][step]
              const blocks = [1, 2, 3, 5, 7, 9, 9][step]
              const carY = step === 0 ? 330 : step === 6 ? 24 : floorY(floors - 1) - 35
              return (
                <>
                  <line x1="0" x2={right} y1={floorY(3) - 70} y2={floorY(3) - 70} className="stroke-foreground" strokeWidth="5" />
                  <text x="0" y={floorY(3) - 78} className="font-bold">
                    roof: no more floors
                  </text>
                  {[0, 1, 2, 3].map((f) => {
                    const active = step >= 1 && step <= 5 && f === floors - 1
                    return (
                      <g key={f}>
                        <line x1="0" x2={right} y1={floorY(f)} y2={floorY(f)} className="stroke-border" strokeWidth="1.5" />
                        <text x="0" y={floorY(f) - 52} className={active ? 'fill-primary font-bold' : 'fill-muted-foreground'}>
                          {f + 1}
                        </text>
                      </g>
                    )
                  })}
                  {LANES.map((name, i) => (
                    <g key={name}>
                      <line x1={lane[i]} x2={lane[i]} y1={floorY(3) - 66} y2="338" className={i === 2 ? 'stroke-primary' : 'stroke-muted-foreground'} strokeWidth={i === 2 ? 2.5 : 1.5} />
                      <text x={lane[i]} y="356" textAnchor="middle" className={i === 2 ? 'fill-primary font-bold' : ''}>
                        {name}
                      </text>
                    </g>
                  ))}
                  {[0, 1, 2, 3].map((f) => (
                    <g key={f} className={MOVE} style={{ opacity: floors > f ? (floors === f + 1 && step < 6 ? 1 : 0.35) : 0 }}>
                      <Arrow x1={lane[FROM[f]]} y1={floorY(f) - 12} x2={lane[2] - 5} y2={floorY(f) - 30} hot />
                      <rect x={lane[2] - 6} y={floorY(f) - 56} width="12" height="12" className="fill-primary" />
                    </g>
                  ))}
                  <G x={lane[2]} y={carY}>
                    <circle r="9" className="fill-background stroke-primary" strokeWidth="3" />
                  </G>
                  <text x={stackX} y="16" className="font-bold">
                    workspace of “bank”
                  </text>
                  {STACK.map((text, i) => {
                    const here = i < blocks
                    const y = 320 - i * 33
                    const attention = i % 2 === 1
                    return (
                      <G key={text} x={here ? stackX : stackX - 40} y={y} o={here ? 1 : 0}>
                        <rect width={stackW} height="28" className={attention ? HOT : BOX} strokeWidth={attention ? 2 : 1.5} />
                        <text x="7" y="19">
                          {text}
                        </text>
                      </G>
                    )
                  })}
                  <text x={stackX} y="372" className="fill-muted-foreground">
                    red: brought by attention
                  </text>
                  <text x={stackX} y="388" className="fill-muted-foreground">
                    black: start or MLP
                  </text>
                </>
              )
            }}
          </Drawing>
        )}
      </FigurePlayer>
    </Figure>
  )
}

/* --------------------------------------------------- 6. mixture of experts */

/** Eight distinct experts per token, fixed so server and browser agree */
function route(seed: number) {
  const picked = new Set<number>()
  let x = seed
  while (picked.size < 8) {
    x = (x * 75 + 74) % 65537
    picked.add(x % 256)
  }
  return picked
}
const ROUTES = [route(11), route(202), route(3003)]
const WORDS = ['The', 'capital', 'of']

export function LlmMoe() {
  const captions = [
    'One layer holds 256 small networks, the experts, plus one shared expert.',
    'A token arrives. A small router decides where to send it.',
    'Only 8 of the 256 run for this token, plus the shared one.',
    'Next token: the router picks a different 8.',
    'And again for the third token.',
    'Across the whole model: 671 billion weights stored, 37 billion used per token.',
  ]
  return (
    <Figure
      title="Mixture of experts: store a lot, run a little"
      caption="Notice how few squares light up for each token. The counts are DeepSeek-V3’s; which squares light here is illustrative. The grid shows one layer, the bars the whole model."
    >
      <FigurePlayer label="A router choosing experts" steps={captions} ms={1900}>
        {(step) => (
          <Drawing label="A grid of 256 experts of which eight light up for each token" narrow={[330, 476]} wide={[640, 330]}>
            {(wide, W) => {
              const cols = wide ? 32 : 16
              const pitch = wide ? 18 : 19
              const size = pitch - 4
              const left = (W - cols * pitch + 4) / 2
              const gridY = 88
              const bottom = gridY + (256 / cols) * pitch
              const token = step <= 2 ? 0 : step === 3 ? 1 : 2
              const active = step >= 2 ? ROUTES[token] : null
              const barMax = W - 20
              return (
                <>
                  <G x={step === 0 ? 2 : W / 2 - 150} y={4} o={step === 0 ? 0 : 1}>
                    <rect width="80" height="28" className={HOT} strokeWidth="2" />
                    <text x="40" y="19" textAnchor="middle" className="fill-primary font-bold">
                      {WORDS[token]}
                    </text>
                  </G>
                  <Arrow x1={W / 2 - 66} y1={18} x2={W / 2 - 44} y2={18} hot={step >= 1} />
                  <rect x={W / 2 - 40} y="4" width="80" height="28" className={BOX} strokeWidth="2.5" />
                  <text x={W / 2} y="23" textAnchor="middle" className="font-bold">
                    router
                  </text>
                  <Arrow x1={W / 2} y1={34} x2={W / 2} y2={58} hot={step >= 2 && step <= 4} />
                  <text x={left} y="78">
                    256 routed experts
                  </text>
                  <rect x={W - left - 14} y="66" width="14" height="14" className={step >= 2 ? 'fill-primary' : 'fill-muted stroke-muted-foreground'} />
                  <text x={W - left - 20} y="78" textAnchor="end">
                    shared, always on
                  </text>
                  {Array.from({ length: 256 }, (_, i) => {
                    const on = active?.has(i)
                    const usedBefore = !on && ROUTES.slice(0, step >= 3 ? token : 0).some((r) => r.has(i))
                    return (
                      <rect
                        key={i}
                        x={left + (i % cols) * pitch}
                        y={gridY + Math.floor(i / cols) * pitch}
                        width={size}
                        height={size}
                        strokeWidth={usedBefore ? 1.5 : 1}
                        className={`transition-colors duration-500 motion-reduce:transition-none ${on ? 'fill-primary stroke-primary' : usedBefore ? 'fill-muted stroke-primary' : 'fill-muted stroke-border'}`}
                      />
                    )
                  })}
                  <g className={MOVE} style={{ opacity: step >= 5 ? 1 : 0 }}>
                    <text x="2" y={bottom + 22}>
                      stored: <tspan className="font-bold">671 billion</tspan>
                    </text>
                    <Grow x={2} y={bottom + 28} w={barMax} h={12} k={step >= 5 ? 1 : 0} className="fill-muted-foreground" />
                    <text x="2" y={bottom + 62}>
                      used for one token: <tspan className="fill-primary font-bold">37 billion</tspan>
                    </text>
                    <Grow x={2} y={bottom + 68} w={barMax} h={12} k={step >= 5 ? 37 / 671 : 0} className="fill-primary" />
                  </g>
                </>
              )
            }}
          </Drawing>
        )}
      </FigurePlayer>
    </Figure>
  )
}

/* -------------------------------------------------------------- 7. training */

const TEXT = ['the cat sat on the mat', 'the cat ate the fish', 'the dog sat on the rug']
const VOCAB = [...new Set(TEXT.join(' ').split(' '))]
const PAIRS = TEXT.flatMap((line) => {
  const ids = line.split(' ').map((w) => VOCAB.indexOf(w))
  return ids.slice(1).map((next, i) => [ids[i], next])
})
const TRAIN_STEPS = 100
const SNAPSHOTS = [0, 2, 5, 10, 20, 40, 100]

/** A bigram model: one logit per (word, next word), trained by full-batch gradient descent */
function train() {
  const V = VOCAB.length
  const logits = Array.from({ length: V }, () => new Array<number>(V).fill(0))
  const softmax = (row: number[]) => {
    const e = row.map(Math.exp)
    const total = e.reduce((a, b) => a + b, 0)
    return e.map((x) => x / total)
  }
  const losses: number[] = []
  const tables: number[][][] = []
  for (let step = 0; step <= TRAIN_STEPS; step++) {
    const probs = logits.map(softmax)
    losses.push(PAIRS.reduce((sum, [a, b]) => sum - Math.log(probs[a][b]), 0) / PAIRS.length)
    tables.push(probs)
    const grad = logits.map((row) => row.map(() => 0))
    for (const [a, b] of PAIRS) probs[a].forEach((p, j) => (grad[a][j] += (p - (j === b ? 1 : 0)) / PAIRS.length))
    grad.forEach((row, i) => row.forEach((g, j) => (logits[i][j] -= 4 * g)))
  }
  return { losses, tables }
}
const TRAINED = train()
const CHOICES = ['the', 'cat', 'sat']

export function LlmTraining() {
  const [word, setWord] = useState('the')
  const captions = SNAPSHOTS.map((s, i) =>
    i === 0
      ? `Before training, every word is equally likely. Surprise (loss): ${TRAINED.losses[0].toFixed(2)}.`
      : i === SNAPSHOTS.length - 1
        ? `After ${s} nudges the odds match the sentences. Loss ${TRAINED.losses[s].toFixed(2)}: several words can follow “the”, so it cannot reach zero.`
        : `After ${s} nudges of the weights, the loss is down to ${TRAINED.losses[s].toFixed(2)}.`,
  )
  return (
    <Figure
      title="Training: nudge the weights until the text is less surprising"
      caption={
        <>
          Notice the bars moving from flat to the words that really follow. This model is trained here, in your browser, on the
          three sentences above. It looks only at one word. Real models do the same with billions of weights and a network that
          looks at the whole context.
        </>
      }
    >
      <ul className="!mb-3 !list-none !pl-0 text-sm">
        {TEXT.map((line) => (
          <li key={line} className="!my-0">
            “{line}”
          </li>
        ))}
      </ul>
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm" role="group" aria-label="Word to predict after">
        <span>Predict what follows:</span>
        {CHOICES.map((w) => (
          <button
            key={w}
            type="button"
            aria-pressed={word === w}
            onClick={() => setWord(w)}
            className={`min-h-[2.25rem] border border-foreground px-3 py-1 ${word === w ? 'bg-foreground text-background' : ''}`}
          >
            {w}
          </button>
        ))}
      </div>
      <FigurePlayer label="Training a tiny model" steps={captions} ms={1600}>
        {(step) => {
          const at = SNAPSHOTS[step]
          const probs = TRAINED.tables[at][VOCAB.indexOf(word)]
          const truth = new Set(PAIRS.filter(([a]) => VOCAB[a] === word).map(([, b]) => b))
          return (
            <Drawing label="A falling loss curve and bars for the predicted next word" narrow={[330, 424]} wide={[640, 250]}>
              {(wide) => {
                const cw = wide ? 250 : 286
                const ch = 130
                const top = TRAINED.losses[0]
                const cx = (s: number) => +(30 + (s / TRAIN_STEPS) * cw).toFixed(2)
                const cy = (l: number) => +(30 + (1 - l / top) * ch).toFixed(2)
                const line = TRAINED.losses.map((l, s) => `${s ? 'L' : 'M'}${cx(s)} ${cy(l)}`).join('')
                const bx = wide ? 330 : 0
                const by = wide ? 0 : 206
                const barMax = wide ? 210 : 220
                return (
                  <>
                    <text x="0" y="14" className="font-bold">
                      loss (average surprise)
                    </text>
                    <path d={`M30 30V${30 + ch}H${30 + cw}`} fill="none" className="stroke-foreground" />
                    {[0, 1, 2].map((v) => (
                      <text key={v} x="24" y={cy(v) + 4} textAnchor="end">
                        {v}
                      </text>
                    ))}
                    <text x={30 + cw / 2} y={ch + 50} textAnchor="middle">
                      training step 0 to {TRAIN_STEPS}
                    </text>
                    {/* the curve is revealed by sliding a white cover to the right */}
                    <path d={line} fill="none" className="stroke-primary" strokeWidth="2.5" />
                    <g transform={`translate(${30 + cw + 3} 24)`}>
                      <rect
                        width="100"
                        height={ch + 4}
                        className={`fill-background ${MOVE}`}
                        style={{ transform: `scaleX(${(-(cw + 3 - (at / TRAIN_STEPS) * cw) / 100).toFixed(4)})` }}
                      />
                    </g>
                    <G x={cx(at)} y={cy(TRAINED.losses[at])}>
                      <circle r="5" className="fill-primary" />
                      <text x={at > 60 ? -6 : 8} y={at === 0 ? 18 : -8} textAnchor={at > 60 ? 'end' : 'start'} className="font-bold">
                        {TRAINED.losses[at].toFixed(2)}
                      </text>
                    </G>
                    <g transform={`translate(${bx} ${by})`}>
                      <text y="14" className="font-bold">
                        next word after “{word}”
                      </text>
                      {VOCAB.map((w, i) => (
                        <g key={w} transform={`translate(0 ${22 + i * 21})`}>
                          <text x="40" y="13" textAnchor="end" className={truth.has(i) ? 'font-bold' : 'fill-muted-foreground'}>
                            {w}
                          </text>
                          <Grow x={48} y={2} w={barMax} h={14} k={probs[i]} className={truth.has(i) ? 'fill-primary' : 'fill-muted-foreground'} />
                          <G x={48 + barMax * probs[i] + 6}>
                            <text y="14">{Math.round(probs[i] * 100)}%</text>
                          </G>
                        </g>
                      ))}
                    </g>
                  </>
                )
              }}
            </Drawing>
          )
        }}
      </FigurePlayer>
    </Figure>
  )
}

/* ---------------------------------------------------------------- 8. Dallas */

export function LlmDallas() {
  const captions = [
    'Prompt: “the capital of the state containing Dallas is”.',
    'Inside, features for “Dallas” and for “capital” become active.',
    'Step one: Dallas activates Texas, which appears nowhere in the prompt.',
    'Step two: Texas together with “say a capital” produces “Austin”.',
    'There is also a shortcut straight from Dallas to Austin.',
    'Now the researchers intervene: suppress Texas, switch on California.',
    'The answer becomes Sacramento. The middle concept really is used.',
  ]
  return (
    <Figure
      title="Opening the box: two steps in the head"
      caption="Notice that changing the hidden middle step changes the answer. Simplified from Anthropic’s attribution graph for Claude 3.5 Haiku."
    >
      <FigurePlayer label="The Dallas to Austin circuit" steps={captions} ms={2000}>
        {(step) => (
          <Drawing label="Activation flows from Dallas to Texas to Austin; replacing Texas with California gives Sacramento" narrow={[330, 330]} wide={[640, 330]}>
            {(wide, W) => {
              const w = wide ? 150 : 100
              const dallas = [W * (wide ? 0.28 : 0.24), 290]
              const capital = [W * (wide ? 0.72 : 0.76), 290]
              const texas = [dallas[0], 170]
              const say = [capital[0], 170]
              const california = [W / 2, 232]
              const out = [W / 2, 36]
              const swapped = step >= 5
              const node = (p: number[], text: string, on: boolean, extra?: ReactNode, o = 1) => (
                <G x={p[0]} y={p[1]} o={o}>
                  <rect x={-w / 2} y="-18" width={w} height="36" className={on ? 'fill-background stroke-primary' : BOX} strokeWidth={on ? 3 : 1} />
                  <text y="5" textAnchor="middle" className={on ? 'fill-primary font-bold' : ''}>
                    {text}
                  </text>
                  {extra}
                </G>
              )
              const source = swapped ? california : texas
              return (
                <>
                  <Arrow x1={dallas[0]} y1={dallas[1] - 20} x2={texas[0]} y2={texas[1] + 22} hot={step >= 2 && !swapped} />
                  <Arrow x1={capital[0]} y1={capital[1] - 20} x2={say[0]} y2={say[1] + 22} hot={step >= 2} />
                  <g className={MOVE} style={{ opacity: swapped ? 0.2 : 1 }}>
                    <Arrow x1={texas[0]} y1={texas[1] - 20} x2={out[0] - 40} y2={out[1] + 22} hot={step >= 3 && !swapped} />
                  </g>
                  <Arrow x1={say[0]} y1={say[1] - 20} x2={out[0] + 40} y2={out[1] + 22} hot={step >= 3} />
                  <g className={MOVE} style={{ opacity: swapped ? 1 : 0 }}>
                    <Arrow x1={california[0]} y1={california[1] - 20} x2={out[0]} y2={out[1] + 22} hot />
                  </g>
                  <g className={MOVE} style={{ opacity: step >= 4 ? (swapped ? 0.35 : 1) : 0 }}>
                    <path d={`M${dallas[0] - w / 2} ${dallas[1]}C2 ${dallas[1]} 2 ${out[1]} ${out[0] - w / 2 - 2} ${out[1]}`} fill="none" className="stroke-foreground" strokeWidth="1.5" strokeDasharray="6 5" />
                    <text x="16" y="92">
                      shortcut
                    </text>
                  </g>
                  {node(dallas, 'Dallas', step >= 1)}
                  {node(capital, 'capital', step >= 1)}
                  {node(texas, 'Texas', step >= 2 && !swapped, <g className={MOVE} style={{ opacity: swapped ? 1 : 0 }}><Cross x={0} y={0} r={15} /></g>)}
                  {node(say, 'say a capital', step >= 2)}
                  {node(california, 'California', swapped, undefined, swapped ? 1 : 0)}
                  {node(out, step >= 6 ? 'Sacramento' : step >= 3 ? 'Austin' : '?', step >= 3 && step !== 5)}
                  <text x={out[0] + w / 2 + 8} y={out[1] + 5} className={MOVE} style={{ opacity: step >= 6 ? 1 : 0 }}>
                    was: Austin
                  </text>
                  {[
                    [dallas, texas, 2],
                    [capital, say, 2],
                    [source, out, swapped ? 6 : 3],
                    [say, out, swapped ? 6 : 3],
                  ].map((edge, i) => {
                    const [from, to, when] = edge as [number[], number[], number]
                    const there = step >= when
                    const p = there ? [to[0], to[1] + 20] : [from[0], from[1] - 20]
                    return (
                      <G key={i} x={p[0]} y={p[1]} o={step === when ? 1 : 0}>
                        <circle r="7" className="fill-primary" />
                      </G>
                    )
                  })}
                </>
              )
            }}
          </Drawing>
        )}
      </FigurePlayer>
    </Figure>
  )
}

/* ----------------------------------------------------------------- 9. depth */

const NUMBERS = Array.from({ length: 12 }, (_, i) => i + 1)

/** One 330 x 300 panel: a four-floor model, twelve dependent steps, and (if writing) a page */
function Panel({ writes, step }: { writes: boolean; step: number }) {
  const floorY = (f: number) => 212 - f * 36 // centre of floor f
  const queue = (k: number) => [22 + (k - 1) * 26, 270]
  const page = (k: number) => [206 + ((k - 1) % 4) * 31, 92 + Math.floor((k - 1) / 4) * 40]
  // steps 1, 3 and 5 are passes; 2, 4 and 6 write the result on the page
  const where = (k: number): [number[], 'wait' | 'floor' | 'page' | 'never'] => {
    const pass = Math.floor((k - 1) / 4)
    if (!writes) {
      if (k <= 4) return step >= 1 ? [[75, floorY(k - 1)], 'floor'] : [queue(k), 'wait']
      return [queue(k), step >= 2 ? 'never' : 'wait']
    }
    if (step >= 2 * pass + 2) return [page(k), 'page']
    if (step === 2 * pass + 1) return [[75, floorY((k - 1) % 4)], 'floor']
    return [queue(k), 'wait']
  }
  const pass = writes ? Math.min(2, Math.floor(Math.max(0, step - 1) / 2)) : 0
  const solved = writes ? step >= 6 : false
  const failed = !writes && step >= 2
  return (
    <>
      <text x="4" y="16" className="font-bold" fontSize="15">
        {writes ? 'Writes the steps down' : 'Answers at once'}
      </text>
      <text x="4" y="36" className="fill-muted-foreground">
        {step === 0 ? 'not run yet' : writes ? `${pass + 1} of 3 passes used` : '1 pass, no more'}
      </text>
      <path d="M22 86L75 58L128 86" fill="none" className="stroke-foreground" strokeWidth="2" />
      {[0, 1, 2, 3].map((f) => (
        <g key={f}>
          <rect x="22" y={floorY(f) - 18} width="106" height="36" fill="none" className="stroke-foreground" />
          <text x="29" y={floorY(f) + 5} className="fill-muted-foreground">
            {f + 1}
          </text>
        </g>
      ))}
      <text x="75" y="248" textAnchor="middle">
        model: 4 floors
      </text>
      {writes ? (
        <>
          <path d="M188 58H316L328 70V214H188Z" fill="none" className="stroke-foreground" strokeWidth="1.5" />
          <text x="196" y="74" className="fill-muted-foreground">
            the page
          </text>
          {/* reading the last result back from the page */}
          {[3, 5].map((s, i) => (
            <g key={s} className={MOVE} style={{ opacity: step === s ? 1 : 0 }}>
              <Arrow x1={page(4 * (i + 1))[0] - 12} y1={page(4 * (i + 1))[1] + 10} x2={132} y2={floorY(0) - 2} hot />
              <text x="136" y="222" className="fill-primary font-bold">
                reads {4 * (i + 1)}
              </text>
            </g>
          ))}
        </>
      ) : (
        <g className={MOVE} style={{ opacity: failed ? 1 : 0 }}>
          <Arrow x1={130} y1={floorY(3)} x2={182} y2={floorY(3)} hot />
          <rect x="186" y={floorY(3) - 22} width="138" height="96" className="fill-background stroke-primary" strokeWidth="2" strokeDasharray="6 4" />
          {['out of floors', 'at step 4:', 'steps 5 to 12', 'are guessed'].map((t, i) => (
            <text key={t} x="255" y={floorY(3) - 1 + i * 20} textAnchor="middle" className={i === 0 ? 'fill-primary font-bold' : ''}>
              {t}
            </text>
          ))}
        </g>
      )}
      <g className={MOVE} style={{ opacity: solved ? 1 : 0 }}>
        <rect x="188" y="222" width="140" height="28" className="fill-primary" />
        <text x="258" y="241" textAnchor="middle" className="fill-background font-bold">
          12 of 12: answer
        </text>
      </g>
      {NUMBERS.map((k) => {
        const [[x, y], state] = where(k)
        const onFloor = state === 'floor'
        return (
          <G key={k} x={x} y={y}>
            <circle
              r="12"
              strokeWidth={onFloor || state === 'page' ? 2 : 1.5}
              strokeDasharray={state === 'never' ? '3 3' : undefined}
              className={onFloor ? 'fill-primary stroke-primary' : state === 'page' ? 'fill-background stroke-primary' : state === 'never' ? 'fill-background stroke-primary' : 'fill-background stroke-muted-foreground'}
            />
            <text y="4.5" textAnchor="middle" className={onFloor ? 'fill-background font-bold' : state === 'never' ? 'fill-primary' : ''}>
              {k}
            </text>
          </G>
        )
      })}
      <text x="4" y="298" className="fill-muted-foreground">
        12 steps; each needs the one before
      </text>
    </>
  )
}

export function LlmDepth() {
  const captions = [
    'The same problem twice: 12 steps in a chain, and a model with 4 floors.',
    'One pass through the model: each floor can complete one step of the chain.',
    'Left must answer now, and runs out. Right writes the result of step 4 down.',
    'Right runs the model again. It starts from step 4, already on the page.',
    'The second pass wrote down steps 5 to 8.',
    'A third pass starts from step 8.',
    'All 12 steps done with the same 4 floors. Writing bought more passes.',
  ]
  return (
    <Figure
      title="Why writing steps makes it smarter"
      caption="Notice that the model is identical on both sides; only the right one gets to run again with its earlier results as input. Counts are illustrative: a real layer is not one step, and real passes write one token each."
    >
      <FigurePlayer label="Answering at once compared with writing steps" steps={captions} ms={2300}>
        {(step) => (
          <Drawing label="A four floor model solves four of twelve steps in one pass, but all twelve when it writes results and runs again" narrow={[330, 636]} wide={[690, 306]}>
            {(wide) => (
              <>
                <Panel writes={false} step={step} />
                <line x1={wide ? 344 : 0} y1={wide ? 0 : 318} x2={wide ? 344 : 330} y2={wide ? 306 : 318} className="stroke-foreground" strokeWidth="1" />
                <g transform={wide ? 'translate(358 0)' : 'translate(0 332)'}>
                  <Panel writes step={step} />
                </g>
              </>
            )}
          </Drawing>
        )}
      </FigurePlayer>
    </Figure>
  )
}

/* ------------------------------------------------------------ 10. proof tree */

export function LlmProofTree() {
  const captions = [
    'Try small cases: every result is a multiple of 30.',
    'Factor, and split the goal: show divisibility by 2, by 3 and by 5.',
    'Three consecutive integers give 2 and 3.',
    'A tempting branch: “one of the three is a multiple of 5”.',
    'Test it with n = 2: the three are 1, 2, 3. No 5. Cross it out.',
    'Back up to the last solid point.',
    'Another branch: rewrite so that 5 divides both parts.',
    'So 2, 3 and 5 all divide it, and therefore 30 does.',
  ]
  return (
    <Figure
      title="How it does mathematics: a path with a dead end"
      caption="Notice the dead end: one test with a number kills a plausible sentence, and the path resumes from the last step that held. A reconstruction of a reasoning trace, not a transcript."
    >
      <FigurePlayer label="Proof that n to the fifth minus n is divisible by 30" steps={captions} ms={2300}>
        {(step) => (
          <Drawing label="A proof drawn as a tree with one crossed out branch" narrow={[330, 520]} wide={[640, 520]}>
            {(wide, W) => {
              const main = Math.min(W - 10, 420)
              const half = wide ? 280 : 160
              const lx = half / 2 + 1
              const rx = W - half / 2 - 1
              const box = (cx: number, y: number, w: number, h: number, show: boolean, lines: ReactNode[], kind: 'plain' | 'hot' | 'dead' = 'plain') => (
                <G x={cx} y={show ? y : y - 10} o={show ? 1 : 0}>
                  <rect x={-w / 2} width={w} height={h} className={kind === 'plain' ? BOX : HOT} strokeWidth={kind === 'plain' ? 1 : 2} strokeDasharray={kind === 'dead' ? '6 4' : undefined} />
                  {lines.map((l, i) => (
                    <text key={i} y={19 + i * 19} textAnchor="middle" className={i === 0 ? 'font-bold' : ''}>
                      {l}
                    </text>
                  ))}
                </G>
              )
              const pos = [
                [W / 2, 60], [W / 2, 138], [W / 2, 208], [lx, 278], [lx, 364], [W / 2, 224], [rx, 278], [W / 2, 478],
              ]
              return (
                <>
                  <text x={W / 2} y="21" textAnchor="middle" fontSize="15">
                    Claim: n<Pow n="5" /> − n is divisible by 30
                  </text>
                  {step >= 1 && <Arrow x1={W / 2} y1={74} x2={W / 2} y2={88} />}
                  {step >= 2 && <Arrow x1={W / 2} y1={140} x2={W / 2} y2={156} />}
                  {step >= 3 && <Arrow x1={W / 2 - 40} y1={208} x2={lx} y2={252} dashed={step >= 4} />}
                  {step >= 6 && <Arrow x1={W / 2 + 40} y1={208} x2={rx} y2={252} hot />}
                  {step >= 7 && <Arrow x1={rx} y1={420} x2={W / 2 + 40} y2={436} hot />}
                  {box(W / 2, 28, main, 46, true, ['Small cases, n = 1 to 5', '0, 30, 240, 1020, 3120'])}
                  {box(W / 2, 90, main, 50, step >= 1, [
                    '30 = 2 × 3 × 5',
                    <>
                      (n−1) · n · (n+1) · (n<Pow n="2" />+1)
                    </>,
                  ])}
                  {box(W / 2, 158, main, 48, step >= 2, ['2 and 3 divide it', 'three consecutive integers'])}
                  {box(lx, 254, half, 70, step >= 3, ['Wrong turn', '“one of the three is', 'a multiple of 5”'], step >= 4 ? 'dead' : 'plain')}
                  {box(lx, 336, half, 70, step >= 4, ['Test: n = 2', 'three are 1, 2, 3', <>no 5 (it is in n<Pow n="2" />+1)</>], 'dead')}
                  <g className={MOVE} style={{ opacity: step >= 4 ? 1 : 0 }}>
                    <Cross x={lx} y={330} r={13} />
                  </g>
                  {box(rx, 254, half, 70, step >= 6, [
                    'Right idea',
                    <>
                      n<Pow n="2" />+1 =
                    </>,
                    '(n−2)(n+2) + 5',
                  ], 'hot')}
                  {box(rx, 336, half, 82, step >= 6, ['Two parts:', 'five consecutive', 'integers, plus', '5 × something'], 'hot')}
                  {box(W / 2, 438, main, 70, step >= 7, [
                    <>
                      30 divides n<Pow n="5" /> − n
                    </>,
                    'Negative n works the same way.',
                    'Check at n = 3: 120 + 120 = 240',
                  ], 'hot')}
                  <G x={step === 5 ? W / 2 + main / 2 - 12 : pos[step][0] - (step >= 3 && step !== 7 ? half / 2 - 12 : main / 2 - 12)} y={step === 5 ? 182 : [40, 102, 170, 266, 348, 182, 266, 450][step]}>
                    <circle r="7" className="fill-primary" />
                  </G>
                </>
              )
            }}
          </Drawing>
        )}
      </FigurePlayer>
    </Figure>
  )
}

/* ---------------------------------------------------------------- 11. kernel */

export function LlmVerify() {
  const captions = [
    'The model proposes a proof in a formal language and hands it over.',
    'The kernel, a small trusted program, checks it line by line.',
    'Line 3 does not follow from the rules. It stops there.',
    'The error message goes back to the model.',
    'The model rewrites line 3 and hands the proof in again.',
    'Every line checks. The proof is accepted.',
    'But the kernel never asks whether this is the statement you meant.',
  ]
  return (
    <Figure
      title="A verifier: the kernel reads every line, not your intention"
      caption="Notice the two separate questions: does the proof prove the statement (a machine checks), and does the statement say what you meant (people check). The proof lines are plain descriptions, not Lean code, and the slip shown is illustrative."
    >
      <FigurePlayer label="A proof checked by a kernel" steps={captions} ms={2100}>
        {(step) => (
          <Drawing label="A proof is checked line by line, rejected, fixed and accepted, while the statement is checked by nobody in the machine" narrow={[330, 470]} wide={[640, 332]}>
            {(wide) => {
              const fixed = step >= 4
              const lines = ['1. Split 30 into 2, 3, 5', '2. Factor the expression', fixed ? '3. Rewrite to show 5' : '3. “One of three has a 5”', '4. So 30 divides it']
              // how many lines the kernel has passed, and where it is reading
              const passed = [0, 2, 2, 2, 0, 4, 4][step]
              const reading = [0, 1, 2, 2, 0, 3, 3][step]
              const sideX = wide ? 350 : 0
              const sideY = wide ? 24 : 312
              const sideW = wide ? 288 : 328
              return (
                <>
                  <text x="0" y="16" className="font-bold">
                    proof from the model
                  </text>
                  <path d="M1 26H282L298 42V208H1Z" fill="none" className="stroke-foreground" strokeWidth="1.5" />
                  <G y={38 + reading * 42} o={step === 0 || step === 4 ? 0 : 1}>
                    <rect x="6" width="286" height="34" className={step === 2 || step === 3 ? HOT : BOX} strokeWidth="2.5" />
                  </G>
                  {lines.map((t, i) => (
                    <g key={i} transform={`translate(0 ${38 + i * 42})`}>
                      <text x="14" y="22" className={(i === 2 && step >= 2 && step <= 4) ? 'fill-primary font-bold' : ''}>
                        {t}
                      </text>
                      <g className={MOVE} style={{ opacity: i < passed ? 1 : 0 }}>
                        <Tick x={272} y={17} />
                      </g>
                      {i === 2 && (
                        <g className={MOVE} style={{ opacity: step === 2 || step === 3 ? 1 : 0 }}>
                          <Cross x={272} y={17} />
                        </g>
                      )}
                    </g>
                  ))}
                  <rect x="40" y="246" width="220" height="44" className={BOX} strokeWidth="3" />
                  <text x="150" y="265" textAnchor="middle" className="font-bold">
                    kernel
                  </text>
                  <text x="150" y="283" textAnchor="middle">
                    {step >= 5 ? 'accepted' : step === 2 || step === 3 ? 'rejected at line 3' : 'checks each step'}
                  </text>
                  <Arrow x1={90} y1={212} x2={90} y2={244} hot={step === 1 || step === 4} />
                  <g className={MOVE} style={{ opacity: step === 3 ? 1 : 0 }}>
                    <Arrow x1={210} y1={244} x2={210} y2={212} hot />
                  </g>
                  <G x={214} y={step >= 3 ? 214 : 252} o={step === 3 ? 1 : 0}>
                    <rect width="52" height="24" className="fill-primary" />
                    <text x="26" y="17" textAnchor="middle" className="fill-background font-bold">
                      error
                    </text>
                  </G>
                  <g transform={`translate(${sideX} ${sideY})`} className={MOVE} style={{ opacity: step >= 6 ? 1 : 0.35 }}>
                    <rect x="1" y="1" width={sideW - 2} height="150" className={step >= 6 ? HOT : BOX} strokeWidth="2" strokeDasharray="6 4" />
                    <text x="12" y="24" className="font-bold">
                      Not checked by the kernel
                    </text>
                    <text x="12" y="54">
                      You meant: true for <tspan className="font-bold">every</tspan> n
                    </text>
                    <text x="12" y="80">
                      You wrote: true for <tspan className="fill-primary font-bold">some</tspan> n
                    </text>
                    <text x="12" y="112">
                      A perfect proof of the second
                    </text>
                    <text x="12" y="134">
                      still passes. A person must read it.
                    </text>
                  </g>
                </>
              )
            }}
          </Drawing>
        )}
      </FigurePlayer>
    </Figure>
  )
}

/* ----------------------------------------------------------------- 12. agent */

const LOG = ['goal: fix the failing test', 'asked: run the tests', 'result: 1 test fails', 'asked: edit the code', 'result: file changed', 'asked: run the tests', 'result: all pass']

export function LlmAgent() {
  const captions = [
    'The context starts with a goal.',
    'The model reads the context and decides on an action, written as text.',
    'Ordinary code outside the model runs the tool.',
    'The result is observed: appended to the context.',
    'Second turn: it reads more than before, and decides to edit the code.',
    'The tool edits the file; the result is appended.',
    'Third turn: run the tests again.',
    'They pass, the goal is met, the loop stops.',
  ]
  return (
    <Figure
      title="An agent: the same loop, with tools and a growing context"
      caption="Notice that the model only reads and writes text; the acting happens outside it, and everything that happens ends up in the context. The task is illustrative."
    >
      <FigurePlayer label="An agent loop" steps={captions} ms={1900}>
        {(step) => (
          <Drawing label="A loop of read, decide, act and observe, next to a context that grows" narrow={[330, 490]} wide={[640, 280]}>
            {(wide) => {
              const lines = [1, 2, 2, 3, 4, 5, 6, 7][step]
              // 0 read, 1 decide, 2 act, 3 observe
              const phase = [0, 1, 2, 3, 1, 3, 2, 3][step]
              const spots = [[62, 40], [248, 40], [248, 198], [62, 198]]
              const names = ['read', 'decide', 'run tool', 'observe']
              const docX = wide ? 370 : 30
              const docY = wide ? 8 : 258
              return (
                <>
                  <rect x="4" y="6" width="302" height="72" fill="none" className="stroke-foreground" strokeDasharray="4 3" />
                  <text x="155" y="96" textAnchor="middle" className="fill-muted-foreground">
                    inside the model
                  </text>
                  <text x="155" y="155" textAnchor="middle" className="fill-muted-foreground">
                    outside: ordinary code
                  </text>
                  <line x1="0" x2="310" y1="126" y2="126" className="stroke-border" strokeWidth="2" />
                  <Arrow x1={112} y1={40} x2={196} y2={40} hot={phase === 1} />
                  <Arrow x1={248} y1={64} x2={248} y2={174} hot={phase === 2} />
                  <Arrow x1={196} y1={198} x2={114} y2={198} hot={phase === 3} />
                  <Arrow x1={62} y1={174} x2={62} y2={64} hot={phase === 0} />
                  {spots.map(([x, y], i) => (
                    <g key={i}>
                      <rect x={x - 48} y={y - 22} width="96" height="44" className={phase === i ? 'fill-primary stroke-primary' : BOX} strokeWidth="1.5" />
                      <text x={x} y={y + 5} textAnchor="middle" className={phase === i ? 'fill-background font-bold' : ''}>
                        {names[i]}
                      </text>
                    </g>
                  ))}
                  <g transform={`translate(${docX} ${docY})`}>
                    <text y="14" className="font-bold">
                      context
                    </text>
                    <g transform="translate(0 24)">
                      <rect width="250" height={200} fill="none" className="stroke-border" strokeDasharray="3 4" />
                      <g className={MOVE} style={{ transform: `scaleY(${((lines * 27 + 11) / 200).toFixed(3)})` }}>
                        <rect width="250" height="200" fill="none" className="stroke-foreground" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                      </g>
                      {LOG.map((t, i) => (
                        <G key={i} x={i < lines ? 10 : -20} y={8 + i * 27} o={i < lines ? 1 : 0}>
                          <text y="14" className={i === lines - 1 ? 'fill-primary font-bold' : ''}>
                            {t}
                          </text>
                        </G>
                      ))}
                    </g>
                  </g>
                </>
              )
            }}
          </Drawing>
        )}
      </FigurePlayer>
    </Figure>
  )
}
