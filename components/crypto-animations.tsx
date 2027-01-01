'use client'

import { useState, type ReactNode } from 'react'
import { Button, Figure, Slider } from '@/components/crypto-figures'
import { FigurePlayer } from '@/components/figure-player'

/* ------------------------------------------------------------- drawing kit */

const MOVE = 'transition-all duration-500 motion-reduce:transition-none'

/** An element that stays on the drawing and moves, fades or shrinks between steps */
function At({ x = 0, y = 0, s = 1, o = 1, children }: { x?: number; y?: number; s?: number; o?: number; children: ReactNode }) {
  return (
    <g className={MOVE} style={{ transform: `translate(${x}px, ${y}px) scale(${s})`, opacity: o }}>
      {children}
    </g>
  )
}

/**
 * One drawing with two layouts: 640 units wide, and 336 units wide for phones,
 * so that the text never renders under 12px.
 */
function Stage({ title, wide, narrow, draw }: { title: string; wide: number; narrow: number; draw: (small: boolean) => ReactNode }) {
  return (
    <>
      {[false, true].map((small) => (
        <svg
          key={String(small)}
          viewBox={`0 0 ${small ? 336 : 640} ${small ? narrow : wide}`}
          className={small ? 'block w-full sm:hidden' : 'hidden w-full sm:block'}
          fontSize={small ? 13 : 14}
          fill="currentColor"
          role="img"
        >
          <title>{title}</title>
          {draw(small)}
        </svg>
      ))}
    </>
  )
}

type TextProps = { x?: number; y?: number; a?: 'start' | 'middle' | 'end'; b?: boolean; muted?: boolean; accent?: boolean; children: ReactNode }

function T({ x = 0, y = 0, a = 'middle', b, muted, accent, children }: TextProps) {
  return (
    <text x={x} y={y} textAnchor={a} fontWeight={b ? 700 : 400} className={accent ? 'fill-primary' : muted ? 'fill-muted-foreground' : undefined}>
      {children}
    </text>
  )
}

const ink = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5 } as const

function Person({ name, dashed }: { name: string; dashed?: boolean }) {
  return (
    <g>
      <circle cy={-14} r={9} {...ink} strokeDasharray={dashed ? '3 2' : undefined} />
      <path d="M-16 14 C-16 -8 16 -8 16 14 Z" {...ink} strokeDasharray={dashed ? '3 2' : undefined} />
      <T y={30} b>
        {name}
      </T>
    </g>
  )
}

/** A page: readable lines, or scrambled marks once encrypted */
function Doc({ sealed }: { sealed?: boolean }) {
  return (
    <g>
      <path d="M-13 -17 H5 L13 -9 V17 H-13 Z" className="fill-background stroke-current" strokeWidth={1.5} />
      <path d="M5 -17 V-9 H13" {...ink} />
      <path d="M-8 -4 H8 M-8 2 H8 M-8 8 H3" {...ink} className={MOVE} opacity={sealed ? 0 : 1} />
      <path
        d="M-9 -6h3v3h-3zM0 -5h3v3h-3zM-5 0h3v3h-3zM5 1h3v3h-3zM-9 6h3v3h-3zM0 7h3v3h-3zM5 -2h3v3h-3zM-1 -11h3v3h-3zM-9 11h3v3h-3zM4 10h3v3h-3z"
        className={MOVE}
        opacity={sealed ? 1 : 0}
      />
    </g>
  )
}

/** A key: filled is secret, hollow is public */
function Key({ hollow, accent, big }: { hollow?: boolean; accent?: boolean; big?: boolean }) {
  const cls = `${accent ? 'stroke-primary' : 'stroke-current'} ${hollow ? 'fill-background' : accent ? 'fill-primary' : 'fill-current'}`
  return (
    <g transform={big ? 'scale(1.35)' : undefined}>
      <path d="M-3 -2 H15 V6 H11 V2 H9 V5 H5 V2 H-3 Z" className={cls} strokeWidth={1.2} />
      <circle cx={-9} r={7} className={cls} strokeWidth={1.5} />
      <circle cx={-11} r={2} className="fill-background" />
    </g>
  )
}

/** A key shut inside a padlocked box: a wrapped key */
function Wrapped() {
  return (
    <g>
      <path d="M-7 -12 V-17 C-7 -26 7 -26 7 -17 V-12" {...ink} />
      <rect x={-20} y={-12} width={40} height={24} className="fill-background stroke-current" strokeWidth={2} />
      <g transform="translate(-2 0) scale(0.75)">
        <Key accent />
      </g>
    </g>
  )
}

function Cylinder({ w = 60, h = 46 }: { w?: number; h?: number }) {
  return (
    <g>
      <path d={`M${-w / 2} ${-h / 2} V${h / 2} C${-w / 2} ${h / 2 + 11} ${w / 2} ${h / 2 + 11} ${w / 2} ${h / 2} V${-h / 2}`} {...ink} />
      <ellipse cy={-h / 2} rx={w / 2} ry={7} {...ink} />
    </g>
  )
}

function Rack() {
  return (
    <g>
      {[-18, -5, 8].map((y) => (
        <g key={y}>
          <rect x={-22} y={y} width={44} height={11} {...ink} />
          <circle cx={14} cy={y + 5.5} r={2} />
        </g>
      ))}
    </g>
  )
}

/** A small labelled parcel that travels between two places */
function Token({ w, children, strong }: { w: number; children: ReactNode; strong?: boolean }) {
  return (
    <g>
      <rect x={-w / 2} y={-12} width={w} height={24} className={`fill-background ${strong ? 'stroke-primary' : 'stroke-current'}`} strokeWidth={strong ? 2 : 1.2} />
      <T y={5}>{children}</T>
    </g>
  )
}

const Tick = () => <path d="M-8 0 L-2 6 L9 -7" className="stroke-current" fill="none" strokeWidth={3} />
const Cross = () => <path d="M-7 -7 L7 7 M7 -7 L-7 7" className="stroke-primary" fill="none" strokeWidth={3} />

/** Straight arrow with its head at (x2, y2) */
function Arrow({ x1, y1, x2, y2, dashed, both }: { x1: number; y1: number; x2: number; y2: number; dashed?: boolean; both?: boolean }) {
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-current" strokeWidth={1.5} strokeDasharray={dashed ? '5 4' : undefined} />
      <path d="M0 0 L-9 -4.5 V4.5 Z" transform={`translate(${x2} ${y2}) rotate(${angle})`} />
      {both && <path d="M0 0 L-9 -4.5 V4.5 Z" transform={`translate(${x1} ${y1}) rotate(${angle + 180})`} />}
    </g>
  )
}

const modpow = (base: number, exp: number, mod: number) => {
  let result = 1
  for (let i = 0; i < exp; i++) result = (result * base) % mod
  return result
}

/* ------------------------------------------- the cast, shared by two scenes */

type Point = [number, number]

const places = (small: boolean) =>
  small
    ? {
        ana: [168, 40] as Point,
        tap: [168, 150] as Point,
        mallory: [52, 138] as Point,
        copy1: [31, 220] as Point,
        copy2: [78, 220] as Point,
        box: [110, 214, 220, 152] as const,
        server: [150, 268] as Point,
        db: [226, 268] as Point,
        vault: [298, 268] as Point,
        store: [226, 338] as Point,
        bruno: [168, 430] as Point,
      }
    : {
        ana: [60, 110] as Point,
        tap: [220, 110] as Point,
        mallory: [220, 220] as Point,
        copy1: [164, 300] as Point,
        copy2: [278, 300] as Point,
        box: [350, 26, 180, 304] as const,
        server: [440, 82] as Point,
        db: [440, 178] as Point,
        vault: [440, 297] as Point,
        store: [440, 253] as Point,
        bruno: [592, 110] as Point,
      }

function World({ small, mallory, vault }: { small: boolean; mallory: boolean; vault?: boolean }) {
  const p = places(small)
  const [bx, by, bw, bh] = p.box
  return (
    <g>
      {/* the network, and what leads to Bruno */}
      <path d={small ? `M168 78 V214 M168 366 V404` : `M100 100 H350 M530 100 H564`} {...ink} strokeDasharray="6 4" />
      <T x={small ? 194 : 288} y={small ? 108 : 74} a={small ? 'start' : 'middle'} muted>
        network
      </T>
      <rect x={bx} y={by} width={bw} height={bh} {...ink} />
      <T x={bx + 8} y={by + 19} a="start" b>
        {small ? 'Service' : 'Notes service'}
      </T>
      <g transform={`translate(${p.server})`}>
        <Rack />
      </g>
      <g transform={`translate(${p.db})`}>
        <Cylinder />
        <T y={small ? -34 : 48} muted>
          {small ? '' : 'database'}
        </T>
      </g>
      {vault && (
        <g transform={`translate(${p.vault})`}>
          <rect x={-24} y={-26} width={48} height={48} {...ink} strokeWidth={3} />
          <g transform="translate(-2 -6)">
            <Key />
          </g>
          <T y={16}>KEK</T>
        </g>
      )}
      <g transform={`translate(${p.ana})`}>
        <Person name="Ana" />
        <rect x={20} y={-26} width={22} height={38} rx={3} {...ink} />
        <path d="M27 7 H35" {...ink} />
      </g>
      <g transform={`translate(${p.bruno})`}>
        <Person name="Bruno" />
      </g>
      <At x={p.mallory[0]} y={p.mallory[1]} o={mallory ? 1 : 0}>
        <Person name="Mallory" dashed />
        <path d={small ? `M22 -4 L108 12` : `M0 -32 V-110`} {...ink} strokeDasharray="2 3" />
      </At>
    </g>
  )
}

/* ------------------------------------------------- 1. the story, no crypto */

export function CryptoScene() {
  return (
    <Figure
      title="Ana’s story with no cryptography at all"
      caption="Count the readable copies at the end. Ana wanted two readers, herself and Bruno; Mallory got the file twice, once from the network and once from the database. The rest of the article closes both."
    >
      <FigurePlayer
        label="Ana’s file without cryptography"
        ms={2000}
        steps={[
          'Ana has a medical file and wants only Bruno, her doctor, to read it.',
          'Mallory controls the network between Ana and the notes service.',
          'Ana uploads the file, and it travels as it is, readable.',
          'Mallory copies it while it passes.',
          'The service stores the file in its database.',
          'Later, Mallory copies the whole database.',
          'Bruno can read the file, and so can Mallory, twice over.',
        ]}
      >
        {(step) => (
          <Stage
            title="Ana, her phone, the network, Mallory, the notes service with its database, and Bruno"
            wide={350}
            narrow={470}
            draw={(small) => {
              const p = places(small)
              const file: Point = step < 2 ? [p.ana[0] + (small ? 66 : 2), p.ana[1] + (small ? -6 : -56)] : step < 4 ? p.tap : p.db
              return (
                <g>
                  <World small={small} mallory={step >= 1} />
                  <At x={step >= 3 ? p.copy1[0] : p.tap[0]} y={step >= 3 ? p.copy1[1] : p.tap[1]} o={step >= 3 ? 1 : 0}>
                    <Doc />
                    <T y={small ? 34 : 36} accent>
                      {small ? 'copy 1' : 'from network'}
                    </T>
                  </At>
                  <At x={step >= 5 ? p.copy2[0] : p.db[0]} y={step >= 5 ? p.copy2[1] : p.db[1]} o={step >= 5 ? 1 : 0}>
                    <Doc />
                    <T y={small ? 34 : 36} accent>
                      {small ? 'copy 2' : 'from database'}
                    </T>
                  </At>
                  <At x={step >= 6 ? p.bruno[0] + (small ? 52 : 0) : p.db[0]} y={step >= 6 ? p.bruno[1] - (small ? 4 : -66) : p.db[1]} o={step >= 6 ? 1 : 0}>
                    <Doc />
                  </At>
                  <At x={file[0]} y={file[1]}>
                    <Doc />
                  </At>
                </g>
              )
            }}
          />
        )}
      </FigurePlayer>
    </Figure>
  )
}

/* ------------------------------------------------------------ 2. key space */

const YEAR = 365.25 * 86400
const RATE_LOG = 18 // keys per second: a billion machines, a billion keys each

const big = (years: number): ReactNode => {
  for (const [size, name] of [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']] as const)
    if (years >= size && years < size * 1000) return `${Number((years / size).toPrecision(2))} ${name} years`
  if (years < 1e6) return `${Number(years.toPrecision(2)).toLocaleString('en-US')} years`
  const e = Math.floor(Math.log10(years))
  return (
    <>
      {(years / 10 ** e).toFixed(1)} × 10<sup>{e}</sup> years
    </>
  )
}

const timeFor = (seconds: number): ReactNode => {
  if (seconds < 1) return 'less than a second'
  if (seconds < 120) return `about ${Math.round(seconds)} seconds`
  if (seconds < 7200) return `about ${Math.round(seconds / 60)} minutes`
  if (seconds < 172800) return `about ${Math.round(seconds / 3600)} hours`
  if (seconds < YEAR) return `about ${Math.round(seconds / 86400)} days`
  return <>about {big(seconds / YEAR)}</>
}

/* position on the logarithmic line, from 10^-13 to 10^60 seconds */
const onLine = (log10: number) => 14 + ((log10 + 13) / 73) * 308

export function CryptoKeySpace() {
  const [bits, setBits] = useState(128)
  const log = (bits - 1) * Math.log10(2) - RATE_LOG
  const x = onLine(log)
  const marks = [
    ['1 second', 0, 70],
    ['1 year', Math.log10(YEAR), 88],
    ['age of the universe', Math.log10(13.8e9 * YEAR), 106],
  ] as const

  return (
    <Figure
      title="Expected time to find a random key by trying them all"
      caption="Each step to the right on this line multiplies the time by the same factor, so equal distances are not equal durations. Assumes Mallory tries a billion billion keys per second and that every key is equally likely."
    >
      <Slider label="Key length in bits" min={20} max={256} value={bits} onChange={setBits} />
      <p className="mt-3" role="status" data-testid="keytime">
        A {bits}-bit key: <b>{timeFor(10 ** log)}</b>
      </p>
      <svg viewBox="0 0 336 114" className="mx-auto mt-2 block w-full max-w-[30rem]" fontSize="13" fill="currentColor" role="img">
        <title>Logarithmic time line with marks at one second, one year and the age of the universe</title>
        <line x1={10} x2={326} y1={44} y2={44} className="stroke-current" strokeWidth={1.5} />
        <path d="M326 44 L317 39.5 V48.5 Z" />
        <T x={10} y={14} a="start" muted>
          shorter
        </T>
        <T x={326} y={14} a="end" muted>
          longer
        </T>
        {marks.map(([label, at, y]) => (
          <g key={label}>
            <line x1={onLine(at)} x2={onLine(at)} y1={38} y2={y - 12} className="stroke-current" strokeDasharray="2 3" />
            <T x={onLine(at) + (at > 10 ? -3 : -4)} y={y} a={at > 10 ? 'start' : 'end'}>
              {label}
            </T>
          </g>
        ))}
        <rect x={10} y={41} width={Math.max(0, x - 10)} height={6} className="fill-primary" />
        <g style={{ transform: `translate(${x}px, 44px)` }}>
          <circle r={7} className="fill-primary" />
          <T y={-13} a={x < 50 ? 'start' : x > 286 ? 'end' : 'middle'} b accent>
            {bits} bits
          </T>
        </g>
      </svg>
    </Figure>
  )
}

/* ---------------------------------------------------------------- 3. nonce */

const SIDE = 24
type Bits = number[]
const picture = (on: (x: number, y: number) => boolean): Bits => Array.from({ length: SIDE * SIDE }, (_, i) => (on(i % SIDE, Math.floor(i / SIDE)) ? 1 : 0))

const HEART = picture((px, py) => {
  const x = (px - 11.5) / 9.5
  const y = (10.5 - py) / 9.5
  return (x * x + y * y - 1) ** 3 - x * x * y * y * y <= 0
})
const LETTER = picture((x, y) => {
  if (y < 2 || y > 21) return false
  const half = ((y - 2) / 19) * 8
  const d = Math.abs(x - 11.5)
  return Math.abs(d - half - 0.5) < 1.8 || (y >= 13 && y <= 15 && d < half)
})

/** Toy pseudorandom generator (xorshift). A real cipher derives its stream from the key and the nonce. */
const stream = (seed: number): Bits => {
  let s = seed
  return Array.from({ length: SIDE * SIDE }, () => {
    s ^= s << 13
    s ^= s >>> 17
    s ^= s << 5
    return (s >>> 16) & 1
  })
}
const xor = (a: Bits, b: Bits) => a.map((bit, i) => bit ^ b[i])

const S1 = stream(0x2f6e2b1)
const S2 = stream(0x71c9a4d)
const C1 = xor(HEART, S1)
const C2 = xor(LETTER, S1)
const C2_NEW = xor(LETTER, S2)

function Bitmap({ bits, size, label, accent }: { bits: Bits; size: number; label: string; accent?: boolean }) {
  const cell = size / SIDE
  const d = bits.map((bit, i) => (bit ? `M${(i % SIDE) * cell} ${Math.floor(i / SIDE) * cell}h${cell}v${cell}h${-cell}z` : '')).join('')
  return (
    <g>
      <rect x={-2} y={-2} width={size + 4} height={size + 4} className={`fill-background ${accent ? 'stroke-primary' : 'stroke-current'}`} strokeWidth={accent ? 2.5 : 1} />
      <path d={d} />
      <T x={size / 2} y={size + 18}>
        {label}
      </T>
    </g>
  )
}

export function CryptoNonce() {
  return (
    <Figure
      title="Why a nonce must never repeat"
      caption="Compare the two boxes on the right. Reusing the stream lets the heart and the letter show through without anyone knowing the key. The pictures are 24 by 24 bits and the stream comes from a toy generator; the XOR is computed here."
    >
      <FigurePlayer
        label="Reusing a nonce"
        ms={2000}
        steps={[
          'Two drawings to encrypt under the same key.',
          'Key and nonce produce a stream of random-looking bits.',
          'Each drawing XORed with that one stream looks like noise.',
          'Mallory XORs the two ciphertexts together, with no key.',
          'The stream cancels, and both drawings show through.',
          'Done right: a new nonce gives the second drawing a different stream.',
          'Now XORing the two ciphertexts gives only noise.',
        ]}
      >
        {(step) => (
          <Stage
            title="Two drawings encrypted with the same stream and then with different streams"
            wide={470}
            narrow={374}
            draw={(small) => {
              const size = small ? 72 : 96
              const col = small ? [2, 90, 178, 262] : [20, 190, 360, 520]
              const row = small ? [22, 120] : [28, 160]
              const low = small ? [252, 318] : [322, 408]
              const mid = (row[0] + row[1]) / 2
              const tiny = small ? 40 : 48
              return (
                <g>
                  <T x={col[0]} y={14} a="start" b>
                    Same nonce twice
                  </T>
                  {[HEART, LETTER].map((bits, i) => (
                    <At key={i} x={col[0]} y={row[i]}>
                      <Bitmap bits={bits} size={size} label="drawing" />
                    </At>
                  ))}
                  <At x={col[1]} y={mid} o={step >= 1 ? 1 : 0}>
                    <Bitmap bits={S1} size={size} label="one stream" />
                  </At>
                  {[C1, C2].map((bits, i) => (
                    <At key={i} x={step >= 2 ? col[2] : col[0]} y={row[i]} o={step >= 2 ? 1 : 0}>
                      <Bitmap bits={bits} size={size} label="cipher" />
                    </At>
                  ))}
                  <At o={step >= 3 ? 1 : 0}>
                    {row.map((y) => (
                      <Arrow key={y} x1={col[2] + size + 3} y1={y + size / 2} x2={col[3] - 4} y2={mid + size / 2} />
                    ))}
                    <g transform={`translate(${col[3]} ${mid})`}>
                      <rect x={-2} y={-2} width={size + 4} height={size + 4} className="fill-background stroke-primary" strokeWidth={2.5} />
                      <T x={size / 2} y={size / 2 + 5}>
                        ?
                      </T>
                      {step < 4 && (
                        <T x={size / 2} y={size + 18}>
                          XOR
                        </T>
                      )}
                    </g>
                  </At>
                  <At x={col[3]} y={mid} o={step >= 4 ? 1 : 0}>
                    <Bitmap bits={xor(C1, C2)} size={size} label="XOR" accent />
                  </At>

                  <At o={step >= 5 ? 1 : 0}>
                    <line x1={0} x2={small ? 336 : 640} y1={low[0] - 30} y2={low[0] - 30} className="stroke-current" strokeDasharray="4 4" />
                    <T x={col[0]} y={low[0] - 10} a="start" b>
                      New nonce each time
                    </T>
                  </At>
                  {[S1, S2].map((bits, i) => (
                    <At key={i} x={col[1] + (small ? 16 : 24) + i * (small ? 0 : 0)} y={low[0] + i * (tiny + 26)} o={step >= 5 ? 1 : 0}>
                      <Bitmap bits={bits} size={tiny} label="" />
                      <T x={-8} y={tiny / 2 + 5} a="end">
                        {`stream ${i + 1}`}
                      </T>
                    </At>
                  ))}
                  {[C1, C2_NEW].map((bits, i) => (
                    <At key={i} x={col[2] + (small ? 16 : 24)} y={low[0] + i * (tiny + 26)} o={step >= 5 ? 1 : 0}>
                      <Bitmap bits={bits} size={tiny} label="" />
                    </At>
                  ))}
                  <At x={step >= 6 ? col[3] : col[2]} y={low[0] + (small ? 4 : 10)} o={step >= 6 ? 1 : 0}>
                    <Bitmap bits={xor(C1, C2_NEW)} size={size} label="XOR" />
                  </At>
                </g>
              )
            }}
          />
        )}
      </FigurePlayer>
    </Figure>
  )
}

/* ---------------------------------------------------------------- 4. pairs */

function Circle({ n, lines, title }: { n: number; lines: boolean; title: string }) {
  const points = Array.from({ length: n }, (_, i) => {
    const t = (i / n) * 2 * Math.PI - Math.PI / 2
    return [150 + 112 * Math.cos(t), 150 + 112 * Math.sin(t)]
  })
  return (
    <svg viewBox="0 0 300 300" className="mx-auto block w-full max-w-[20rem]" fill="currentColor" role="img">
      <title>{title}</title>
      {lines && points.flatMap(([x1, y1], i) => points.slice(i + 1).map(([x2, y2], j) => <line key={`${i}-${j}`} x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-current" strokeWidth={0.8} />))}
      {points.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle r={lines ? 7 : 20} className="fill-background stroke-current" strokeWidth={1.5} />
          {!lines && (
            <>
              <g transform="translate(-1 -6) scale(0.8)">
                <Key hollow />
              </g>
              <g transform="translate(-1 7) scale(0.8)">
                <Key accent />
              </g>
            </>
          )}
        </g>
      ))}
    </svg>
  )
}

export function CryptoPairs() {
  const [n, setN] = useState(8)
  const shared = (n * (n - 1)) / 2
  return (
    <Figure
      title="One shared key per pair, or one key pair per person"
      caption="Move the slider and watch the left side fill up while the right side only gains one circle at a time. Key pairs still leave one question open: whether a public key really belongs to its claimed owner."
    >
      <Slider label="People" min={2} max={16} value={n} onChange={setN} />
      <div className="mt-3 grid gap-6 sm:grid-cols-2">
        <div>
          <p className="text-center text-sm">
            <b data-testid="shared-count">{shared}</b> shared keys, each delivered in secret
          </p>
          <Circle n={n} lines title={`${n} people and ${shared} lines, one shared key each`} />
        </div>
        <div>
          <p className="text-center text-sm">
            <b data-testid="pair-count">{n}</b> key pairs, public halves published
          </p>
          <Circle n={n} lines={false} title={`${n} people, each with one key pair`} />
        </div>
      </div>
    </Figure>
  )
}

/* ---------------------------------------------------------------- 5. curve */

/* y^2 = x^3 + 7 over the integers modulo 67: same shape of equation as real curves, tiny field */
const FIELD = 67
type Pt = [number, number]

const fmod = (n: number) => ((n % FIELD) + FIELD) % FIELD
const finv = (n: number) => modpow(fmod(n), FIELD - 2, FIELD)

const add = (p: Pt | null, q: Pt | null): Pt | null => {
  if (!p) return q
  if (!q) return p
  if (p[0] === q[0] && fmod(p[1] + q[1]) === 0) return null
  const slope = p[0] === q[0] && p[1] === q[1] ? fmod(3 * p[0] * p[0] * finv(2 * p[1])) : fmod((q[1] - p[1]) * finv(q[0] - p[0]))
  const x = fmod(slope * slope - p[0] - q[0])
  return [x, fmod(slope * (p[0] - x) - p[1])]
}

const CURVE: Pt[] = []
for (let x = 0; x < FIELD; x++) for (let y = 0; y < FIELD; y++) if (fmod(y * y - x * x * x - 7) === 0) CURVE.push([x, y])
const ORDER = CURVE.length + 1 // plus the point at infinity
const ORDER_IS_PRIME = Array.from({ length: Math.floor(Math.sqrt(ORDER)) - 1 }, (_, i) => i + 2).every((d) => ORDER % d !== 0)

const BASE: Pt = [2, 22]
const HOPS = 19
/* MULTIPLES[k - 1] is kG */
const MULTIPLES: Pt[] = [BASE]
while (MULTIPLES.length < HOPS) MULTIPLES.push(add(MULTIPLES[MULTIPLES.length - 1], BASE)!)

const px = ([x]: Pt) => 14 + x * 4.65
const py = ([, y]: Pt) => 322 - y * 4.65

export function CryptoCurve() {
  const shown = [0, 1, 2, 3, 7, 13, HOPS, HOPS]
  const Q = MULTIPLES[HOPS - 1]
  return (
    <Figure
      title="Hopping around a small curve"
      caption={
        <>
          A toy: the equation y<sup>2</sup> = x<sup>3</sup> + 7 modulo {FIELD}, which has {ORDER} points{ORDER_IS_PRIME ? ', a prime number' : ''}. The points are computed here. With {ORDER} points anyone can count the hops; real curves use numbers of more than 70 digits.
        </>
      }
    >
      <FigurePlayer
        label="Adding a point to itself"
        ms={1800}
        steps={[
          'Every dot is a point of the curve.',
          'Start at one of them, called G.',
          'Add G to itself: the result, 2G, lands somewhere else.',
          'Add G again to reach 3G.',
          'Each further G is one more hop, here up to 7G.',
          'The hops follow no visible pattern, here up to 13G.',
          `After ${HOPS} hops we stop: that point is Q.`,
          'Publish only G and Q. How many hops apart are they?',
        ]}
      >
        {(step) => {
          const k = shown[step]
          const hidden = step === 7
          const now = k ? MULTIPLES[k - 1] : BASE
          return (
            <svg viewBox="0 0 336 360" className="mx-auto block w-full max-w-[28rem]" fontSize="14" fill="currentColor" role="img">
              <title>Scatter of the curve points, with the path of repeated additions of G</title>
              {CURVE.map((p) => (
                <circle key={p.join()} cx={px(p)} cy={py(p)} r={2.2} className="fill-muted-foreground" />
              ))}
              {MULTIPLES.slice(1).map((p, i) => (
                <line
                  key={i}
                  x1={px(MULTIPLES[i])}
                  y1={py(MULTIPLES[i])}
                  x2={px(p)}
                  y2={py(p)}
                  className={`stroke-current ${MOVE}`}
                  strokeWidth={1}
                  style={{ opacity: !hidden && i + 2 <= k ? (i + 2 === k ? 1 : 0.35) : 0 }}
                />
              ))}
              <At x={px(now)} y={py(now)} o={step >= 1 ? 1 : 0}>
                <circle r={7} className="fill-primary" />
                <g style={{ opacity: k > 1 && step < 6 ? 1 : 0 }}>
                  <text y={-12} textAnchor="middle" fontWeight={700} stroke="white" strokeWidth={4} paintOrder="stroke">
                    {k}G
                  </text>
                </g>
              </At>
              <At x={px(Q)} y={py(Q)} o={step >= 6 ? 1 : 0}>
                <circle r={9} fill="none" className="stroke-primary" strokeWidth={2.5} />
                <text y={-14} textAnchor="middle" fontWeight={700} stroke="white" strokeWidth={4} paintOrder="stroke">
                  {hidden ? 'Q' : `Q = ${HOPS}G`}
                </text>
              </At>
              <At x={px(BASE)} y={py(BASE)} o={step >= 1 ? 1 : 0}>
                <rect x={-6} y={-6} width={12} height={12} />
                <text y={22} textAnchor="middle" fontWeight={700} stroke="white" strokeWidth={4} paintOrder="stroke">
                  G
                </text>
              </At>
              <At x={168} y={350} o={hidden ? 1 : 0}>
                <T b accent>
                  From G to Q: how many hops?
                </T>
              </At>
            </svg>
          )
        }}
      </FigurePlayer>
    </Figure>
  )
}

/* ------------------------------------------------------- 6. man in the middle */

/* the same toy group and secrets as the Diffie-Hellman figure, plus Mallory's secret */
const DH = { p: 23, g: 5, a: 6, b: 15, m: 13 }
const shareA = modpow(DH.g, DH.a, DH.p)
const shareB = modpow(DH.g, DH.b, DH.p)
const shareM = modpow(DH.g, DH.m, DH.p)
const keyAna = modpow(shareM, DH.a, DH.p)
const keyBruno = modpow(shareM, DH.b, DH.p)
const malloryWithAna = modpow(shareA, DH.m, DH.p)
const malloryWithBruno = modpow(shareB, DH.m, DH.p)
/* what Bruno signs (the shares as he saw them) against what Ana saw */
const transcriptMatches = [shareM, shareB].join() === [shareA, shareM].join()

const MITM_PLAIN = [
  'Ana and Bruno each pick a secret and compute a share to send.',
  `Ana sends her share ${shareA}, and Mallory stops it.`,
  `Bruno receives Mallory’s share ${shareM} instead.`,
  `Bruno replies with ${shareB}, and Mallory stops that too.`,
  `Ana receives Mallory’s share ${shareM} instead.`,
  'Two keys now exist, and Mallory holds both.',
  'Mallory opens each message, reads it, and locks it again.',
]
const MITM_SIGNED = [
  'Bruno plays the server: Ana already knows his public signing key.',
  `Ana sends ${shareA}; Mallory swaps in ${shareM}.`,
  `Bruno signs both shares as he saw them: ${shareM} and ${shareB}.`,
  'The reply and its signature reach Mallory.',
  `She swaps the share again but cannot make a new signature.`,
  `Ana checks: the signature covers ${shareM}, not her ${shareA}.`,
  'Ana closes the connection before using any key.',
]

export function CryptoMitm() {
  const [signed, setSigned] = useState(false)
  return (
    <Figure
      title="Mallory in the middle of a key agreement"
      caption={`Switch between the two cases. Unsigned, both ends see working encryption and notice nothing; signed, the swap shows. Toy numbers (p = ${DH.p}, g = ${DH.g}), computed here. The signature is drawn, not computed, and Ana must already have Bruno’s genuine public key.`}
    >
      <div className="mb-3 flex flex-wrap gap-2">
        <Button pressed={!signed} onClick={() => setSigned(false)}>
          Unsigned shares
        </Button>
        <Button pressed={signed} onClick={() => setSigned(true)}>
          Shares signed by the server
        </Button>
      </div>
      <FigurePlayer key={String(signed)} label={signed ? 'Signed key agreement under attack' : 'Man in the middle'} ms={2000} steps={signed ? MITM_SIGNED : MITM_PLAIN}>
        {(step) => (
          <Stage
            title="Ana, Mallory and Bruno exchanging key shares"
            wide={320}
            narrow={320}
            draw={(small) => {
              const x = small ? [44, 168, 292] : [80, 320, 560]
              const w = small ? 58 : 70
              const near = small ? 16 : 40 // how far Mallory's tokens sit from her
              const [ana, mal, bruno] = x
              const Y1 = 104
              const Y2 = 150
              return (
                <g>
                  {['Ana', 'Mallory', 'Bruno'].map((name, i) => (
                    <g key={name} transform={`translate(${x[i]} 34)`}>
                      <Person name={name} dashed={i === 1} />
                    </g>
                  ))}
                  <line x1={ana + 30} x2={bruno - 30} y1={40} y2={40} className="stroke-current" strokeDasharray="6 4" />
                  <rect x={mal - 20} y={8} width={40} height={40} className="fill-background" opacity={0} />
                  {signed ? (
                    <g>
                      {/* A travels and is swapped for M */}
                      <At x={step >= 1 ? mal - near - 12 : ana} y={Y1} o={step >= 1 ? 0.35 : 1}>
                        <Token w={w}>{`A = ${shareA}`}</Token>
                      </At>
                      <At x={step >= 1 ? bruno : mal} y={Y1} o={step >= 1 ? 1 : 0}>
                        <Token w={w} strong>{`M = ${shareM}`}</Token>
                      </At>
                      {/* B with signature travels back */}
                      <At x={step >= 3 ? mal + near + 12 : bruno} y={Y2} o={step >= 3 ? 0.35 : 1}>
                        <Token w={w}>{`B = ${shareB}`}</Token>
                      </At>
                      <At x={step >= 4 ? ana : mal} y={Y2} o={step >= 4 ? 1 : 0}>
                        <Token w={w} strong>{`M = ${shareM}`}</Token>
                      </At>
                      <At x={step >= 4 ? ana : step >= 3 ? mal : bruno} y={Y2 + 44} o={step >= 2 ? 1 : 0}>
                        <Token w={small ? 84 : 120}>{small ? 'signature' : 'Bruno’s signature'}</Token>
                        <T y={30}>{`over ${shareM}, ${shareB}`}</T>
                      </At>
                      <At x={bruno} y={262} o={step < 2 ? 1 : 0.35}>
                        <g transform="translate(0 -4)">
                          <Key />
                        </g>
                        <T y={24}>signing key</T>
                      </At>
                      <At x={ana} y={262} o={step >= 5 ? 1 : 0} s={step >= 5 ? 1 : 0.6}>
                        <T accent b>
                          {transcriptMatches ? 'match' : 'no match'}
                        </T>
                        <T y={20}>{`saw ${shareA}, ${shareM}`}</T>
                      </At>
                      <At x={(ana + mal) / 2} y={296} o={step >= 6 ? 1 : 0}>
                        <g transform="translate(-28 0)">
                          <Cross />
                        </g>
                        <T x={12} y={5} b>
                          closed
                        </T>
                      </At>
                    </g>
                  ) : (
                    <g>
                      <At x={step >= 1 ? mal - near - 12 : ana} y={Y1}>
                        <Token w={w}>{`A = ${shareA}`}</Token>
                      </At>
                      <At x={step >= 2 ? bruno : mal} y={Y1} o={step >= 2 ? 1 : 0}>
                        <Token w={w} strong>{`M = ${shareM}`}</Token>
                      </At>
                      <At x={step >= 3 ? mal + near + 12 : bruno} y={Y2}>
                        <Token w={w}>{`B = ${shareB}`}</Token>
                      </At>
                      <At x={step >= 4 ? ana : mal} y={Y2} o={step >= 4 ? 1 : 0}>
                        <Token w={w} strong>{`M = ${shareM}`}</Token>
                      </At>
                      {(
                        [
                          [ana, keyAna, 'Ana’s key', 2],
                          [mal - (small ? 30 : 44), malloryWithAna, 'with Ana', 2],
                          [mal + (small ? 30 : 44), malloryWithBruno, '', 2],
                          [bruno, keyBruno, 'Bruno’s key', 2],
                        ] as const
                      ).map(([cx, value], i) => (
                        <At key={i} x={cx} y={202} o={step >= 5 ? 1 : 0} s={step >= 5 ? 1 : 0.4}>
                          <g transform="translate(-2 0)">
                            <Key accent={i < 2} />
                          </g>
                          <T y={26} b>
                            {`key ${value}`}
                          </T>
                        </At>
                      ))}
                      {/* a message crosses, is opened and locked again */}
                      <At x={step >= 6 ? ana + 10 : ana} y={268} o={step >= 6 ? 1 : 0}>
                        <Doc sealed />
                        <T y={36}>{`key ${keyAna}`}</T>
                      </At>
                      <At x={step >= 6 ? mal : ana} y={268} o={step >= 6 ? 1 : 0}>
                        <Doc />
                        <T y={36} accent b>
                          read
                        </T>
                      </At>
                      <At x={step >= 6 ? bruno - 10 : mal} y={268} o={step >= 6 ? 1 : 0}>
                        <Doc sealed />
                        <T y={36}>{`key ${keyBruno}`}</T>
                      </At>
                      <At o={step >= 6 ? 1 : 0}>
                        <Arrow x1={ana + 40} y1={268} x2={mal - 30} y2={268} />
                        <Arrow x1={mal + 30} y1={268} x2={bruno - 40} y2={268} />
                      </At>
                    </g>
                  )}
                </g>
              )
            }}
          />
        )}
      </FigurePlayer>
    </Figure>
  )
}

/* ------------------------------------------------------- 7. certificate chain */

function Cert({ w, name, signer, bad }: { w: number; name: string; signer: string; bad?: boolean }) {
  return (
    <g>
      <rect x={-w / 2} y={-32} width={w} height={64} className={`fill-background ${bad ? 'stroke-primary' : 'stroke-current'}`} strokeWidth={1.5} strokeDasharray={bad ? '5 3' : undefined} />
      <T y={-11} b>
        {name}
      </T>
      <T y={7} muted>
        {signer}
      </T>
      {/* the signature mark */}
      <path d="M-22 21 c5 -9 8 6 13 -1 s7 -5 11 0 s9 -4 20 -2" fill="none" className="stroke-current" />
    </g>
  )
}

export function CryptoChain() {
  return (
    <Figure
      title="Following the signatures to a key you already trust"
      caption="Each certificate is checked with the public key of the one above it, and the walk must end on the device’s own list. The impostor can claim any name she likes; she cannot make her chain end on that list. Names are illustrative."
    >
      <FigurePlayer
        label="Verifying a certificate chain"
        ms={2000}
        steps={[
          'The server presents its certificate and the one of the CA that signed it.',
          'The intermediate’s key checks the signature on the site certificate.',
          'The root’s key checks the intermediate, and the root is on the device’s list.',
          'The name matches the site Ana asked for.',
          'The dates are valid, so the browser accepts the key.',
          'Mallory presents her own certificate for the same name.',
          'Her CA is on no trusted list, so the browser rejects it.',
        ]}
      >
        {(step) => (
          <Stage
            title="Root, intermediate and site certificates, and an impostor certificate"
            wide={290}
            narrow={440}
            draw={(small) => {
              const w = small ? 150 : 166
              const pos: Point[] = small ? [[86, 70], [86, 188], [86, 306]] : [[94, 78], [320, 78], [546, 78]]
              const fake: Point[] = small ? [[256, 188], [256, 306]] : [[320, 228], [546, 228]]
              const link = (i: number) => (small ? { x1: 86, y1: pos[i][1] + 32, x2: 86, y2: pos[i + 1][1] - 34 } : { x1: pos[i][0] + w / 2, y1: 78, x2: pos[i + 1][0] - w / 2 - 2, y2: 78 })
              const ok = (x: number, y: number, on: boolean) => (
                <At x={x} y={y} o={on ? 1 : 0} s={on ? 1 : 2}>
                  <circle r={13} className="fill-background stroke-current" />
                  <Tick />
                </At>
              )
              return (
                <g>
                  {/* the list installed on the device */}
                  <rect x={pos[0][0] - w / 2 - 8} y={pos[0][1] - 62} width={w + 16} height={102} {...ink} strokeWidth={2.5} />
                  <T x={pos[0][0]} y={pos[0][1] - 42} b>
                    On Ana’s device
                  </T>
                  <At x={pos[0][0]} y={pos[0][1]}>
                    <Cert w={w} name="Root CA" signer="trusted in advance" />
                  </At>
                  <At x={pos[1][0]} y={pos[1][1]}>
                    <Cert w={w} name="Intermediate CA" signer="signed by Root CA" />
                  </At>
                  <At x={pos[2][0]} y={pos[2][1]}>
                    <Cert w={w} name="notes.example" signer="signed by Interm." />
                  </At>
                  {[0, 1].map((i) => (
                    <g key={i}>
                      <Arrow {...link(i)} />
                      {ok((link(i).x1 + link(i).x2) / 2 + (small ? 0 : 0), (link(i).y1 + link(i).y2) / 2, step >= (i === 0 ? 2 : 1))}
                    </g>
                  ))}
                  {(['name matches', 'dates valid'] as const).map((label, i) => (
                    <At key={label} x={pos[2][0] - (small ? 40 : 60)} y={pos[2][1] + 54 + i * 22} o={step >= 3 + i ? 1 : 0}>
                      <Tick />
                      <T x={16} y={5} a="start">
                        {label}
                      </T>
                    </At>
                  ))}

                  <At y={step >= 5 ? 0 : 30} o={step >= 5 ? 1 : 0}>
                    <At x={fake[0][0]} y={fake[0][1]}>
                      <Cert w={w} name="Unknown CA" signer="on no list" bad />
                    </At>
                    <At x={fake[1][0]} y={fake[1][1]}>
                      <Cert w={w} name="notes.example" signer="signed by Unknown" bad />
                    </At>
                    <Arrow {...(small ? { x1: 256, y1: 220, x2: 256, y2: 272 } : { x1: 320 + w / 2, y1: 228, x2: 546 - w / 2 - 2, y2: 228 })} dashed />
                  </At>
                  {/* the missing link from the unknown CA to the list */}
                  <At o={step >= 6 ? 1 : 0}>
                    <path d={small ? 'M256 156 C256 100 210 70 172 70' : 'M237 228 C150 228 94 190 94 130'} fill="none" className="stroke-primary" strokeWidth={1.5} strokeDasharray="3 4" />
                    <g transform={small ? 'translate(232 91)' : 'translate(133 206)'}>
                      <circle r={13} className="fill-background" />
                      <Cross />
                    </g>
                    <T x={small ? 256 : 546} y={small ? 364 : 284} accent b>
                      rejected
                    </T>
                  </At>
                </g>
              )
            }}
          />
        )}
      </FigurePlayer>
    </Figure>
  )
}

/* ------------------------------------------------------------------ 8. TLS */

/* a message in transit: flap open while anyone can read it, shut once encrypted */
function Mail({ open }: { open?: boolean }) {
  return (
    <g>
      <rect x={-14} y={-8} width={28} height={18} className={open ? 'fill-background stroke-current' : 'fill-current stroke-current'} strokeWidth={1.5} />
      <path d={open ? 'M-14 -8 L0 -19 L14 -8' : 'M-14 -8 L0 3 L14 -8'} fill="none" className={open ? 'stroke-current' : 'stroke-white'} strokeWidth={1.5} />
    </g>
  )
}

/* [step, from the browser?, label, family, open?, what Mallory sees] */
const FLIGHT = [
  [1, true, 'ClientHello', 'HALF KEY', true, ['share, algorithms,', 'usually site name']],
  [2, false, 'ServerHello', 'HALF KEY', true, ['server’s share']],
  [4, false, 'Certificate', 'name + public key', false, ['sealed']],
  [5, false, 'CertificateVerify', 'SIGNATURE', false, ['sealed']],
  [6, false, 'Finished', 'SYMMETRIC (MAC)', false, ['sealed']],
  [7, true, 'Finished', 'SYMMETRIC (MAC)', false, ['sealed']],
  [8, true, 'Application data', 'SYMMETRIC (AEAD)', false, ['sealed, both ways']],
] as const

export function CryptoTls() {
  return (
    <Figure
      title="TLS 1.3 full handshake, one round trip"
      caption="Open envelopes can be read on the way; dark, closed ones cannot, and only the first two messages are open. Words in capitals say which family does the work. Mallory still sees that the connection happens, when, and how much is sent."
    >
      <FigurePlayer
        label="TLS 1.3 handshake"
        ms={1800}
        steps={[
          'The browser opens a connection while Mallory watches the network.',
          'ClientHello goes in clear, already carrying the browser’s key share.',
          'ServerHello comes back in clear with the server’s share.',
          'Both ends now compute the same handshake keys; Mallory cannot.',
          'Everything after is sealed, starting with the server’s certificate.',
          'The server signs the handshake, proving it holds the private key.',
          'A MAC from the server closes its side of the handshake.',
          'The browser checks certificate, signature and MAC, then answers.',
          'Application data flows, encrypted.',
        ]}
      >
        {(step) => (
          <Stage
            title="Messages between browser and server, with a column listing what Mallory sees"
            wide={392}
            narrow={404}
            draw={(small) => {
              const left = small ? 16 : 40
              const right = small ? 200 : 390
              const seen = small ? 276 : 530
              const gap = 46
              return (
                <g>
                  <T x={0} y={14} a="start" b>
                    Browser
                  </T>
                  <T x={right + 20} y={14} a="end" b>
                    Server
                  </T>
                  <T x={seen} y={14} b accent>
                    {small ? 'Mallory sees' : 'What Mallory sees'}
                  </T>
                  <line x1={small ? 222 : 430} x2={small ? 222 : 430} y1={4} y2={small ? 400 : 388} className="stroke-current" strokeWidth={2} />
                  <path d={`M${left} 22 V384 M${right} 22 V384`} className="stroke-current" strokeDasharray="2 4" />
                  {/* keys derived at both ends */}
                  {[left, right].map((x) => (
                    <At key={x} x={x} y={130} o={step >= 3 ? 1 : 0} s={step >= 3 ? 1 : 2}>
                      <circle r={16} className="fill-background" />
                      <g transform="translate(-2 0)">
                        <Key accent />
                      </g>
                    </At>
                  ))}
                  <At x={(left + right) / 2} y={134} o={step >= 3 ? 1 : 0}>
                    <T>keys derived (HKDF)</T>
                  </At>
                  {FLIGHT.map(([when, fromBrowser, label, family, open, sees], i) => {
                    const short = family.replace(/ \(.*\)/, '').replace('name + public key', 'name, key')
                    const y = i < 2 ? 56 + i * gap : 164 + (i - 2) * gap
                    const sent = step >= when
                    const from = fromBrowser ? left : right
                    const to = fromBrowser ? right : left
                    const end = to + (to > from ? -18 : 18)
                    return (
                      <g key={i}>
                        <At x={(left + right) / 2} y={y} o={sent ? 1 : 0}>
                          <T y={-8} b>
                            {label}
                          </T>
                          <T y={9} muted>
                            {small ? short : family}
                          </T>
                        </At>
                        <At o={sent ? 1 : 0}>
                          <Arrow x1={from} y1={y + 17} x2={to} y2={y + 17} dashed={open} both={i === 6} />
                        </At>
                        <At x={sent ? end : from} y={y + 2} o={sent ? 1 : 0}>
                          <Mail open={open} />
                        </At>
                        <At x={sent ? seen : seen - 30} y={y + (sees.length > 1 ? -4 : 4)} o={sent ? 1 : 0}>
                          {sees.map((line, j) => (
                            <T key={j} y={j * 16} muted={!open}>
                              {small ? line.replace('usually site name', 'site name').replace('algorithms', 'ciphers').replace(', both ways', '') : line}
                            </T>
                          ))}
                        </At>
                      </g>
                    )
                  })}
                </g>
              )
            }}
          />
        )}
      </FigurePlayer>
    </Figure>
  )
}

/* ------------------------------------------------------------- 9. envelope */

const envelopeLayout = (small: boolean) =>
  small
    ? {
        app: [1, 1, 334, 176] as const,
        db: [1, 206, 158, 246] as const,
        vault: [177, 206, 158, 246] as const,
        file: [58, 72] as Point,
        dek: [176, 72] as Point,
        wrapped: [280, 82] as Point,
        kekAna: [218, 276] as Point,
        kekBruno: [296, 276] as Point,
        work: [256, 382] as Point,
        stored: [80, 282] as Point,
        copyAna: [44, 388] as Point,
        copyBruno: [116, 388] as Point,
      }
    : {
        app: [1, 1, 300, 196] as const,
        db: [1, 232, 638, 128] as const,
        vault: [376, 1, 263, 196] as const,
        file: [62, 92] as Point,
        dek: [160, 92] as Point,
        wrapped: [254, 100] as Point,
        kekAna: [450, 68] as Point,
        kekBruno: [568, 68] as Point,
        work: [508, 152] as Point,
        stored: [110, 296] as Point,
        copyAna: [300, 300] as Point,
        copyBruno: [450, 300] as Point,
      }

export function CryptoEnvelope() {
  return (
    <Figure
      title="Envelope encryption: write, read and share"
      caption="Follow the red key, the DEK. In clear it exists only briefly, in the application or inside the vault; on disk it is always shut in a box. The KEKs never leave the vault, and the file never goes there. The per-reader keys in the vault are one way to arrange sharing."
    >
      <FigurePlayer
        label="Envelope encryption"
        ms={2600}
        steps={[
          'The file is in the application; the KEK stays inside the key service.',
          'The application creates a fresh key for this one file, the DEK.',
          'The DEK locks the file.',
          'Only a copy of the DEK travels to the key service, never the file.',
          'The KEK locks the DEK, and the locked copy comes back.',
          'Locked file and locked DEK are stored; the plain DEK is erased.',
          'To read, the locked DEK goes to the key service, which checks who asks.',
          'The DEK comes back in clear, opens the file, and is erased again.',
          'To share, the same DEK is locked again for Bruno; the file stays as is.',
        ]}
      >
        {(step) => (
          <Stage
            title="Application memory, database and key service vault, with the file and its keys moving between them"
            wide={362}
            narrow={454}
            draw={(small) => {
              const l = envelopeLayout(small)
              const file: Point = step < 5 ? l.file : l.stored
              const reading = step === 6 || step === 7
              /* the plain data key: born in the app, erased at step 5, back at step 7 */
              const plain = (step >= 1 && step <= 4) || step === 7
              const visit = step === 3
              const wrappedAt = step < 4 || step === 6 ? l.work : step === 4 ? l.wrapped : l.copyAna
              const plainAt = step === 6 ? l.work : l.dek
              const box = (r: readonly [number, number, number, number], strong?: boolean) => <rect x={r[0]} y={r[1]} width={r[2]} height={r[3]} {...ink} strokeWidth={strong ? 3 : 1.5} />
              return (
                <g>
                  {box(l.app)}
                  {box(l.db)}
                  {box(l.vault, true)}
                  <T x={l.app[0] + 8} y={l.app[1] + 20} a="start" b>
                    {small ? 'Application (memory)' : 'Application memory'}
                  </T>
                  <T x={l.db[0] + 8} y={l.db[1] + 20} a="start" b>
                    {small ? 'Database' : 'Database: what is stored'}
                  </T>
                  <T x={l.vault[0] + 8} y={l.vault[1] + 20} a="start" b>
                    {small ? 'Key service' : 'Key service vault'}
                  </T>
                  {(
                    [
                      [l.kekAna, 'KEK, Ana', 1],
                      [l.kekBruno, 'KEK, Bruno', step >= 8 ? 1 : 0.25],
                    ] as const
                  ).map(([at, label, o]) => (
                    <At key={label} x={at[0]} y={at[1]} o={o}>
                      <g transform="translate(-3 0)">
                        <Key big />
                      </g>
                      <T y={30}>{label}</T>
                    </At>
                  ))}

                  <At x={file[0]} y={file[1]} s={1.5}>
                    <Doc sealed={step >= 2} />
                  </At>
                  <At x={file[0]} y={file[1] + 44}>
                    <T>{step >= 2 ? 'locked file' : 'file'}</T>
                  </At>
                  {/* the copy loaded to be read */}
                  <At x={reading ? l.file[0] : l.stored[0]} y={reading ? l.file[1] : l.stored[1]} o={reading ? 1 : 0}>
                    <g transform="scale(1.5)">
                      <Doc sealed={step !== 7} />
                    </g>
                    <T y={44}>{step === 7 ? 'opened' : 'loaded copy'}</T>
                  </At>

                  {/* the plain DEK kept by the application */}
                  <At x={plainAt[0]} y={plainAt[1]} o={plain ? 1 : 0} s={plain ? 1 : 0.2}>
                    <g transform="translate(-3 0)">
                      <Key accent big />
                    </g>
                    <T y={28} b accent>
                      DEK
                    </T>
                  </At>
                  <At x={l.dek[0]} y={l.dek[1]} o={step === 5 || step === 6 || step === 8 ? 1 : 0}>
                    <T muted>DEK erased</T>
                  </At>

                  {/* the copy sent to be wrapped */}
                  <At x={visit ? l.work[0] : l.dek[0]} y={visit ? l.work[1] : l.dek[1]} o={visit ? 1 : 0}>
                    <g transform="translate(-3 0)">
                      <Key accent big />
                    </g>
                    <T y={28}>DEK copy</T>
                  </At>

                  {/* Ana's wrapped DEK: made in the vault, then stored, and sent back to read */}
                  <At x={wrappedAt[0]} y={wrappedAt[1]} o={step >= 4 ? 1 : 0}>
                    <Wrapped />
                    <T y={30}>{step === 4 ? 'locked DEK' : 'for Ana'}</T>
                  </At>
                  {/* while her copy is being unlocked, the stored one stays in the database */}
                  <At x={l.copyAna[0]} y={l.copyAna[1]} o={step === 6 ? 1 : 0}>
                    <Wrapped />
                    <T y={30}>for Ana</T>
                  </At>
                  <At x={l.work[0]} y={l.work[1]} o={step === 6 ? 1 : 0}>
                    <T y={small ? 52 : -30}>allowed?</T>
                  </At>

                  {/* Bruno's copy */}
                  <At x={step >= 8 ? l.copyBruno[0] : l.work[0]} y={step >= 8 ? l.copyBruno[1] : l.work[1]} o={step >= 8 ? 1 : 0}>
                    <Wrapped />
                    <T y={30} b>
                      for Bruno
                    </T>
                  </At>
                </g>
              )
            }}
          />
        )}
      </FigurePlayer>
    </Figure>
  )
}

/* ------------------------------------------------------------- 10. passkey */

export function CryptoPasskey() {
  return (
    <Figure
      title="Passkey registration and login (WebAuthn)"
      caption="The private key, the filled one, never leaves the left column, and neither does the fingerprint or face check. The server gets a public key once and afterwards only signatures over fresh challenges."
    >
      <FigurePlayer
        label="Passkey registration and login"
        ms={2400}
        steps={[
          'Registration: the server sends a random challenge and its RP ID.',
          'The browser checks the RP ID against the page’s domain and passes it on.',
          'After Ana’s gesture, the authenticator creates a key pair for this site.',
          'Only the public key travels, with a credential ID and authenticatorData.',
          'The server checks challenge and origin, then stores the public key.',
          'Login: the server sends a new challenge.',
          'A gesture unlocks the private key, which signs authenticatorData and the hash of clientDataJSON.',
          'The signature goes back with authenticatorData and clientDataJSON.',
          'The server verifies them with the stored public key, and Ana is in.',
        ]}
      >
        {(step) => (
          <Stage
            title="Authenticator, browser and server, with the keys, the challenge and the signature"
            wide={330}
            narrow={350}
            draw={(small) => {
              const x = small ? [55, 168, 281] : [90, 320, 550]
              const [dev, browser, server] = x
              const login = step >= 5
              const w = small ? 96 : 130
              const challenge = step === 0 ? browser : step === 1 ? dev : step === 5 ? dev : step === 6 ? dev : server
              return (
                <g>
                  <g transform={`translate(${dev} 0)`}>
                    <rect x={small ? -52 : -74} y={28} width={small ? 104 : 148} height={270} rx={14} {...ink} strokeWidth={2.5} />
                    <T y={18} b>
                      {small ? 'Authenticator' : 'Ana’s authenticator'}
                    </T>
                  </g>
                  <g transform={`translate(${browser} 0)`}>
                    <rect x={small ? -46 : -70} y={48} width={small ? 92 : 140} height={26} {...ink} />
                    <path d={`M${small ? -46 : -70} 56 H${small ? 46 : 70}`} {...ink} />
                    <T y={18} b>
                      Browser
                    </T>
                  </g>
                  <g transform={`translate(${server} 0)`}>
                    <g transform="translate(0 60)">
                      <Rack />
                    </g>
                    <T y={18} b>
                      Server
                    </T>
                  </g>
                  <T x={browser} y={320} b accent>
                    {login ? 'Login' : 'Registration'}
                  </T>

                  {/* challenge, outward */}
                  <At x={step === 0 || step === 1 || step === 5 ? challenge : server} y={108} o={step === 0 || step === 1 || step === 5 ? 1 : 0}>
                    <Token w={w}>{login ? 'challenge' : small ? 'challenge' : 'challenge, RP ID'}</Token>
                  </At>
                  <At x={browser} y={142} o={step === 1 ? 1 : 0}>
                    <Tick />
                    <T y={24}>RP ID ok</T>
                  </At>

                  {/* the private key stays */}
                  <At x={dev} y={220} o={step >= 2 ? 1 : 0} s={step >= 2 ? 1 : 0.3}>
                    <g transform="translate(-2 0)">
                      <Key accent big />
                    </g>
                    <T y={28} b>
                      private key
                    </T>
                  </At>
                  {/* the public key moves to the server */}
                  <At x={step >= 3 ? server : dev} y={step >= 3 ? 220 : 266} o={step >= 2 ? 1 : 0}>
                    <g transform="translate(-2 0)">
                      <Key hollow accent big />
                    </g>
                    <T y={28}>public key</T>
                  </At>
                  <At x={dev} y={150} o={step === 2 || step === 6 ? 1 : 0}>
                    <path d="M-12 8 C-14 -14 14 -14 12 8 M-7 10 C-9 -7 9 -7 7 10 M-2 11 C-3 0 3 0 2 11" {...ink} />
                    <T y={28}>gesture</T>
                  </At>
                  <At x={server} y={266} o={step === 4 ? 1 : 0}>
                    <T>stored</T>
                  </At>

                  {/* the signature comes back */}
                  <At x={step >= 7 ? server : dev} y={108} o={step >= 6 ? 1 : 0}>
                    <Token w={w} strong>
                      signature
                    </Token>
                  </At>
                  <At x={server} y={148} o={step >= 8 ? 1 : 0} s={step >= 8 ? 1 : 2}>
                    <Tick />
                    <T y={26} b>
                      verified
                    </T>
                  </At>
                  <At o={step >= 8 ? 1 : 0}>
                    <Arrow x1={server - (small ? 56 : 90)} y1={178} x2={dev + (small ? 56 : 90)} y2={178} />
                    <Arrow x1={dev + (small ? 56 : 90)} y1={206} x2={server - (small ? 56 : 90)} y2={206} />
                    <T x={browser} y={171}>
                      challenge
                    </T>
                    <T x={browser} y={225}>
                      signature
                    </T>
                  </At>
                </g>
              )
            }}
          />
        )}
      </FigurePlayer>
    </Figure>
  )
}

/* ----------------------------------------------------------- 11. threshold */

const Share = () => (
  <g>
    <path d="M-13 -10 H13 V2 L7 -2 L1 8 L-5 2 L-13 10 Z" className="fill-background stroke-primary" strokeWidth={2} />
  </g>
)

export function CryptoThreshold() {
  return (
    <Figure
      title="Rebuilding a split key, or signing without rebuilding it"
      caption="Look at where a complete key ever exists: on the first machine for a moment, on none in the second. Both use two shares out of three. The drawing shows the idea, not the messages of a real protocol such as FROST."
    >
      <FigurePlayer
        label="Secret sharing against threshold signatures"
        ms={2200}
        steps={[
          'Three holders each keep a share, and any two are enough.',
          'Gathering: two holders send their shares to one machine.',
          'The full key now exists there, and could be stolen.',
          'The machine signs with it.',
          'Threshold signing: each of two holders computes a partial signature.',
          'Only the partial signatures travel, and they are combined.',
          'One ordinary signature comes out, and the key was never assembled.',
        ]}
      >
        {(step) => (
          <Stage
            title="Two panels: shares gathered into one key, and partial signatures combined"
            wide={330}
            narrow={660}
            draw={(small) => (
              <g>
                {[false, true].map((threshold) => {
                  const holders = [56, 160, 264]
                  const dx = small ? 8 : threshold ? 320 : 0
                  const dy = small && threshold ? 332 : 0
                  return (
                    <g key={String(threshold)} transform={`translate(${dx} ${dy})`}>
                      <T x={160} y={16} b>
                        {threshold ? 'Threshold signing' : 'Gather the shares'}
                      </T>
                      <rect x={90} y={150} width={140} height={78} {...ink} />
                      <T x={160} y={246} muted>
                        {threshold ? 'combiner' : 'one machine'}
                      </T>
                      {holders.map((x, i) => {
                        const used = i < 2
                        const moved = !threshold && used && step >= 1
                        return (
                          <g key={x}>
                            <g transform={`translate(${x} 58)`}>
                              <Person name={`holder ${i + 1}`} />
                            </g>
                            <At x={moved ? 134 + i * 52 : x} y={moved ? 189 : 104} o={moved && step >= 2 ? 0 : 1}>
                              <Share />
                            </At>
                            {threshold && used && (
                              <At x={step >= 5 ? 134 + i * 52 : x} y={step >= 5 ? 180 : 130} o={step >= 4 ? (step >= 6 ? 0 : 1) : 0}>
                                <Token w={48}>part</Token>
                              </At>
                            )}
                          </g>
                        )
                      })}
                      {threshold ? (
                        <At x={160} y={step >= 6 ? 283 : 189} o={step >= 6 ? 1 : 0}>
                          <Token w={92}>signature</Token>
                          <g transform="translate(70 0)">
                            <Tick />
                          </g>
                        </At>
                      ) : (
                        <>
                          <At x={160} y={180} o={step >= 2 ? 1 : 0} s={step >= 2 ? 1 : 0.4}>
                            <g transform="translate(-4 0)">
                              <Key accent big />
                            </g>
                            <T y={30} b accent>
                              full key
                            </T>
                          </At>
                          <At x={160} y={step >= 3 ? 283 : 189} o={step >= 3 ? 1 : 0}>
                            <Token w={92}>signature</Token>
                          </At>
                          <At x={266} y={190} o={step >= 2 ? 1 : 0}>
                            <path d="M-36 0 H-18" className="stroke-primary" strokeWidth={2} strokeDasharray="4 3" fill="none" />
                            <T y={-2} accent b>
                              can be
                            </T>
                            <T y={15} accent b>
                              stolen
                            </T>
                          </At>
                        </>
                      )}
                    </g>
                  )
                })}
                {!small && <line x1={320} x2={320} y1={4} y2={310} className="stroke-current" />}
                {small && <line x1={0} x2={336} y1={314} y2={314} className="stroke-current" />}
              </g>
            )}
          />
        )}
      </FigurePlayer>
    </Figure>
  )
}

/* ------------------------------------------------------------- 12. harvest */

export function CryptoHarvest() {
  return (
    <Figure
      title="Harvest now, decrypt later"
      caption="The recording is made today; only the opening waits. Nobody knows when, or whether, a large enough quantum computer will exist. The hybrid recording stays closed as long as at least one of its two parts holds."
    >
      <FigurePlayer
        label="Harvest now, decrypt later"
        ms={2000}
        steps={[
          'Today: two encrypted connections cross the network Mallory watches.',
          'She cannot read them, but stores a copy of both.',
          'Years pass and the recordings wait in her box.',
          'At an unknown date, a large quantum computer exists.',
          'It breaks X25519, so the first recording opens.',
          'The hybrid also needs ML-KEM broken, so the second stays closed.',
        ]}
      >
        {(step) => (
          <Stage
            title="Timeline from today to an unknown date, with two stored recordings"
            wide={280}
            narrow={330}
            draw={(small) => {
              const now = small ? 40 : 110
              const later = small ? 292 : 530
              const mid = (now + later) / 2
              const rows = [104, 184]
              const marker = step < 2 ? now : step === 2 ? mid : later
              return (
                <g>
                  <Arrow x1={now - 20} y1={40} x2={later + 30} y2={40} />
                  <T x={now} y={22} b>
                    today
                  </T>
                  <T x={later - (small ? 8 : 0)} y={22} b>
                    date unknown
                  </T>
                  <At x={marker} y={40}>
                    <circle r={7} className="fill-primary" />
                  </At>
                  <At o={step >= 1 ? 1 : 0}>
                    <rect x={small ? 4 : 30} y={66} width={small ? 328 : 580} height={170} {...ink} />
                    <T x={small ? 168 : 320} y={258}>
                      Mallory’s box of recorded traffic
                    </T>
                  </At>
                  {/* the two connections on their way */}
                  {rows.map((y) => (
                    <g key={y}>
                      <At o={step === 0 ? 1 : 0}>
                        <path d={`M${small ? 200 : 300} ${y} H${small ? 332 : 600}`} {...ink} strokeDasharray="6 4" />
                      </At>
                      <At x={step === 0 ? (small ? 262 : 430) : later} y={y} o={step === 0 ? 1 : 0}>
                        <Doc sealed />
                      </At>
                    </g>
                  ))}
                  {['X25519 only', 'X25519MLKEM768'].map((name, i) => {
                    const opened = i === 0 && step >= 4
                    return (
                      <g key={name}>
                        <At x={step >= 1 ? now : small ? 262 : 430} y={rows[i]} o={step >= 1 ? 1 : 0}>
                          <Doc sealed={!opened} />
                        </At>
                        <At x={small ? 66 : 150} y={rows[i] - 5}>
                          <T a="start" b>
                            {name}
                          </T>
                          <T y={18} a="start" muted>
                            {i === 0 ? 'elliptic curve only' : 'hybrid with ML-KEM'}
                          </T>
                        </At>
                        <At x={later} y={rows[i]} o={step >= 4 + i ? 1 : 0}>
                          {i === 0 ? (
                            <T y={5} accent b>
                              opened
                            </T>
                          ) : (
                            <T y={5} b>
                              closed
                            </T>
                          )}
                        </At>
                      </g>
                    )
                  })}
                  <At x={small ? 268 : 430} y={small ? 292 : 144} o={step >= 3 ? 1 : 0} s={step >= 3 ? 1 : 0.5}>
                    <rect x={-24} y={-20} width={48} height={40} {...ink} strokeWidth={2.5} />
                    <ellipse rx={17} ry={7} {...ink} />
                    <ellipse rx={17} ry={7} {...ink} transform="rotate(60)" />
                    <ellipse rx={17} ry={7} {...ink} transform="rotate(-60)" />
                    <T y={36}>{small ? '' : 'quantum computer'}</T>
                  </At>
                  {small && (
                    <At o={step >= 3 ? 1 : 0}>
                      <T x={236} y={297} a="end">
                        quantum computer
                      </T>
                    </At>
                  )}
                  <At x={marker} y={40} o={step === 2 ? 1 : 0}>
                    <T y={-16}>years pass</T>
                  </At>
                </g>
              )
            }}
          />
        )}
      </FigurePlayer>
    </Figure>
  )
}

/* ------------------------------------------------- 13. the story, protected */

export function CryptoJourney() {
  return (
    <Figure
      title="Ana’s story again, with every piece in place"
      caption="Compare with the first figure. A filled red key is a private key, a hollow one a public key. Mallory stands in the same two places and gets a copy both times, and both are noise. The service-side design is drawn; in an end-to-end design Ana’s device would lock the file."
    >
      <FigurePlayer
        label="Ana’s file with cryptography"
        ms={2400}
        steps={[
          'Ana logs in with a passkey: the server only has her public key.',
          'TLS builds a tunnel across the network.',
          'The file crosses inside it, and Mallory’s copy is noise.',
          'The service locks the file with a fresh data key, the DEK.',
          'The KEK locks the DEK, and both are stored together.',
          'Ana shares: a second locked copy of the same DEK is made for Bruno.',
          'Bruno logs in with his own passkey and reads the file.',
          'Mallory copies the database and gets only locked things.',
          'The recovery key is split in three, and any two rebuild it.',
        ]}
      >
        {(step) => (
          <Stage
            title="The same cast as the first figure, now with passkeys, TLS, envelope encryption and a split recovery key"
            wide={448}
            narrow={562}
            draw={(small) => {
              const p = places(small)
              const file: Point = step < 2 ? [p.ana[0] + (small ? 66 : 2), p.ana[1] + (small ? -6 : -56)] : step === 2 ? p.tap : p.db
              const shares: Point[] = small ? [[50, 516], [168, 516], [286, 516]] : [[140, 412], [320, 412], [500, 412]]
              return (
                <g>
                  <World small={small} mallory vault />
                  {/* the TLS tunnel */}
                  <At o={step >= 1 ? 1 : 0}>
                    <path d={small ? 'M152 82 V214 M184 82 V214' : 'M100 84 H350 M100 116 H350'} {...ink} strokeWidth={2.5} />
                    <T x={small ? 192 : 140} y={small ? 192 : 138} a={small ? 'start' : 'middle'} b>
                      TLS
                    </T>
                  </At>
                  {/* Bruno has his own tunnel once he connects */}
                  <At o={step >= 6 ? 1 : 0}>
                    <path d={small ? 'M152 366 V404 M184 366 V404' : 'M530 84 H564 M530 116 H564'} {...ink} strokeWidth={2.5} />
                  </At>
                  {/* passkeys: private with the person, public at the server */}
                  <At x={p.ana[0] - (small ? 38 : 34)} y={p.ana[1] - (small ? 10 : 46)}>
                    <Key accent />
                  </At>
                  <At x={p.server[0] - (small ? 12 : 58)} y={p.server[1] + (small ? 36 : 0)}>
                    <Key hollow accent />
                  </At>
                  <At x={p.bruno[0] - (small ? 40 : 2)} y={p.bruno[1] - (small ? 10 : 46)} o={step >= 6 ? 1 : 0}>
                    <Key accent />
                  </At>

                  {/* the locked file and its wrapped keys */}
                  <At x={file[0]} y={file[1]}>
                    <Doc sealed={step >= 3} />
                  </At>
                  <At x={step >= 4 ? p.store[0] - (small ? 26 : 30) : p.vault[0]} y={step >= 4 ? p.store[1] : p.vault[1]} o={step >= 4 ? 1 : 0} s={0.85}>
                    <Wrapped />
                  </At>
                  <At x={step >= 5 ? p.store[0] + (small ? 26 : 30) : p.vault[0]} y={step >= 5 ? p.store[1] : p.vault[1]} o={step >= 5 ? 1 : 0} s={0.85}>
                    <Wrapped />
                  </At>
                  <At x={step >= 6 ? p.bruno[0] + (small ? 52 : 0) : p.db[0]} y={step >= 6 ? p.bruno[1] - (small ? 4 : -66) : p.db[1]} o={step >= 6 ? 1 : 0}>
                    <Doc />
                  </At>

                  {/* Mallory's two copies, both useless */}
                  {[
                    [p.copy1, p.tap, 2, small ? 'copy 1' : 'from network'],
                    [p.copy2, p.db, 7, small ? 'copy 2' : 'from database'],
                  ].map((row) => {
                    const [to, from, when, label] = row as [Point, Point, number, string]
                    const on = step >= when
                    return (
                      <At key={label} x={on ? to[0] : from[0]} y={on ? to[1] : from[1]} o={on ? 1 : 0}>
                        <Doc sealed />
                        <T y={34} accent>
                          {label}
                        </T>
                        <T y={small ? 50 : 51} muted>
                          noise
                        </T>
                      </At>
                    )
                  })}

                  {/* the recovery key, split */}
                  <At o={step >= 8 ? 1 : 0}>
                    <T x={small ? 168 : 320} y={small ? 484 : 378} b>
                      Recovery key, split 2-of-3
                    </T>
                  </At>
                  {['phone', 'printed sheet', 'relative'].map((label, i) => (
                    <At key={label} x={step >= 8 ? shares[i][0] : small ? 168 : 320} y={shares[i][1]} o={step >= 8 ? 1 : 0}>
                      <Share />
                      <T y={28}>{label}</T>
                    </At>
                  ))}
                </g>
              )
            }}
          />
        )}
      </FigurePlayer>
    </Figure>
  )
}
