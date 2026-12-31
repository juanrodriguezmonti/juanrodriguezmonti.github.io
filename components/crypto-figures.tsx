'use client'

import { useEffect, useState, type ReactNode } from 'react'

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

function Button({ pressed, onClick, children }: { pressed?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`min-h-[2.25rem] border border-foreground px-3 py-1 text-sm ${pressed ? 'bg-foreground text-background' : ''}`}
    >
      {children}
    </button>
  )
}

function Slider({ label, value, min, max, onChange, show }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void; show?: string }) {
  return (
    <label className="block text-sm">
      <span>
        {label}: <b>{show ?? value}</b>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        aria-valuetext={show ?? String(value)}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 block w-full accent-primary"
      />
    </label>
  )
}

const hex = (bytes: ArrayBuffer | Uint8Array) =>
  Array.from(new Uint8Array(bytes as ArrayBuffer), (b) => b.toString(16).padStart(2, '0')).join('')

const utf8 = (text: string) => new TextEncoder().encode(text)

const concat = (...parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let at = 0
  for (const p of parts) {
    out.set(p, at)
    at += p.length
  }
  return out
}

const subtle = () => (typeof crypto !== 'undefined' ? crypto.subtle : undefined)

const NoWebCrypto = () => (
  <p className="mt-3 border border-foreground p-3 text-sm" role="status">
    This browser does not expose Web Crypto here (it needs HTTPS or localhost), so the live calculation is unavailable.
  </p>
)

/** Down arrow between stacked boxes */
function Down({ children }: { children?: ReactNode }) {
  return (
    <p className="py-1 text-center text-sm text-muted-foreground">
      <span aria-hidden="true">↓</span> {children}
    </p>
  )
}

function Box({ children, strong, dashed }: { children: ReactNode; strong?: boolean; dashed?: boolean }) {
  return (
    <div className={`border p-2 text-center text-sm ${strong ? 'border-2 border-primary' : 'border-foreground'} ${dashed ? 'border-dashed' : ''}`}>
      {children}
    </div>
  )
}

/* ------------------------------------------------------------- 1. the map */

const pieces = [
  ['Is this the same data as before?', 'Hash function', 'Nothing. No key.'],
  ['Was it changed by someone without the key?', 'MAC', 'A shared key'],
  ['Nobody else may read or alter it', 'Authenticated encryption', 'A shared key and unique nonces'],
  ['We never met, yet need a shared key', 'Key agreement (half keys)', 'Short-lived secret numbers'],
  ['Who is at the other end?', 'Signatures and certificates', 'A private key; a list of trusted CAs'],
  ['Stored data, several readers, key changes', 'Envelope encryption', 'A key encryption key'],
  ['No single person may hold the key', 'Secret sharing, threshold signatures', 'Shares, fewer than the threshold exposed'],
  ['Log in without handing over a secret', 'Passkeys', 'A private key per site'],
]

export function CryptoMap() {
  return (
    <Figure
      title="The pieces, the problem each one solves, and what you still have to protect"
      caption="Look at what each piece asks you to protect. Only the hash asks for nothing, and a hash on its own does not say who computed it."
    >
      <div className="hidden grid-cols-[1.3fr_1fr_1fr] gap-x-4 border-b-2 border-foreground pb-1 text-sm font-bold sm:grid">
        <span>Problem</span>
        <span>Piece</span>
        <span>What stays secret or trusted</span>
      </div>
      {pieces.map(([problem, piece, secret]) => (
        <div key={piece} className="grid gap-x-4 gap-y-1 border-b py-2 text-sm sm:grid-cols-[1.3fr_1fr_1fr]">
          <span>{problem}</span>
          <span className="font-bold text-primary">{piece}</span>
          <span>
            <span className="text-muted-foreground sm:hidden">Protect: </span>
            {secret}
          </span>
        </div>
      ))}
    </Figure>
  )
}

/* ---------------------------------------------------------------- 3. hash */

const HASH_A = 'Potassium: 4.1 mmol/L'
const HASH_B = 'Potassium: 6.1 mmol/L'
/* SHA-256 of the two default strings, so the server-rendered page is already correct */
const DIGEST_A = '66418b4afebb7e2afbb8c0e62baab8f45b18b0a1ccbccf79d65397ada01f3955'
const DIGEST_B = 'd5cc3505e60931217ea369674dac02b741160edde286a6181928981392f74cb0'

const bitsOf = (h: string) => h.split('').flatMap((c) => parseInt(c, 16).toString(2).padStart(4, '0').split(''))

export function CryptoHash() {
  const [a, setA] = useState(HASH_A)
  const [b, setB] = useState(HASH_B)
  const [digests, setDigests] = useState({ a: DIGEST_A, b: DIGEST_B })
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    const s = subtle()
    if (!s) return setMissing(true)
    let live = true
    Promise.all([s.digest('SHA-256', utf8(a)), s.digest('SHA-256', utf8(b))]).then(([x, y]) => {
      if (live) setDigests({ a: hex(x), b: hex(y) })
    })
    return () => {
      live = false
    }
  }, [a, b])

  const bitsA = bitsOf(digests.a)
  const bitsB = bitsOf(digests.b)
  const changed = bitsA.map((bit, i) => bit !== bitsB[i])
  const count = changed.filter(Boolean).length

  return (
    <Figure
      title="SHA-256, live: edit either message"
      caption="Each square is one of the 256 output bits; a filled square differs between the two digests. A one-character edit flips about half of them, and identical messages flip none."
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          ['Original message', a, setA, digests.a] as const,
          ['Edited message', b, setB, digests.b] as const,
        ].map(([label, value, set, digest]) => (
          <div key={label}>
            <label className="block text-sm">
              {label}
              <textarea rows={2} value={value} onChange={(e) => set(e.target.value)} className="mt-1 block w-full border border-foreground bg-background p-2 text-base" />
            </label>
            <p className="mt-1 break-all font-mono text-xs" data-testid={`digest-${label.split(' ')[0].toLowerCase()}`}>
              {digest}
            </p>
          </div>
        ))}
      </div>
      {missing && <NoWebCrypto />}
      <p className="mb-2 mt-3 text-sm" role="status">
        <b data-testid="bits-changed">{count}</b> of 256 bits changed
      </p>
      <div className="grid gap-px" style={{ gridTemplateColumns: 'repeat(32, minmax(0, 1fr))' }} role="img" aria-label={`${count} of 256 bits differ`}>
        {changed.map((c, i) => (
          <span key={i} className={`aspect-square border ${c ? 'border-primary bg-primary' : 'border-border'}`} />
        ))}
      </div>
    </Figure>
  )
}

/* ------------------------------------------------------------ 5. key pair */

export function CryptoKeyPair() {
  return (
    <Figure
      title="One key pair, two different jobs"
      caption="The private key sits at the end of the path when encrypting and at the start when signing. In both it stays with its owner and only the public key is handed around."
    >
      <div className="grid gap-8 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-center font-bold">Encryption: only Bruno reads</p>
          <Box>Ana has a message</Box>
          <Down>encrypts with</Down>
          <Box dashed>Bruno&apos;s PUBLIC key (anyone has it)</Box>
          <Down />
          <Box>Ciphertext, safe to send past Mallory</Box>
          <Down>decrypts with</Down>
          <Box strong>Bruno&apos;s PRIVATE key (only Bruno)</Box>
          <Down />
          <Box>Bruno reads the message</Box>
          <p className="mt-2 text-sm">Gives secrecy. Says nothing about who sent it.</p>
        </div>
        <div>
          <p className="mb-2 text-center font-bold">Signature: everyone checks Ana wrote it</p>
          <Box>Ana has a message</Box>
          <Down>signs with</Down>
          <Box strong>Ana&apos;s PRIVATE key (only Ana)</Box>
          <Down />
          <Box>Message + signature, both readable</Box>
          <Down>verifies with</Down>
          <Box dashed>Ana&apos;s PUBLIC key (anyone has it)</Box>
          <Down />
          <Box>Anyone learns: valid or invalid</Box>
          <p className="mt-2 text-sm">Gives authenticity and integrity. Hides nothing.</p>
        </div>
      </div>
    </Figure>
  )
}

/* ----------------------------------------------------------- 6. half keys */

const P = 23
const G = 5

const modpow = (base: number, exp: number, mod: number) => {
  let result = 1
  for (let i = 0; i < exp; i++) result = (result * base) % mod
  return result
}

export function CryptoHalfKeys() {
  const [a, setA] = useState(6)
  const [b, setB] = useState(15)
  const [broken, setBroken] = useState(false)

  const A = modpow(G, a, P)
  const B = modpow(G, b, P)
  const sA = modpow(B, a, P)
  const sB = modpow(A, b, P)

  const tries: { x: number; value: number }[] = []
  for (let x = 1; x < P; x++) {
    tries.push({ x, value: modpow(G, x, P) })
    if (tries[tries.length - 1].value === A) break
  }
  const found = tries[tries.length - 1].x

  return (
    <Figure
      title="Diffie-Hellman with toy numbers (p = 23, g = 5)"
      caption="Move the secrets. The two ends always reach the same number, and only the two shares cross the network. With p = 23 Mallory can try every exponent; with real parameters that loop would not finish."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="border border-foreground p-3 text-sm">
          <p className="font-bold">Ana</p>
          <Slider label="Secret a" min={1} max={21} value={a} onChange={setA} />
          <p className="mt-2">
            Share A = 5<sup className="text-xs">{a}</sup> mod 23 = <b data-testid="share-a">{A}</b>
          </p>
          <p className="mt-2 border-t pt-2">
            Key = B<sup className="text-xs">a</sup> = {B}
            <sup className="text-xs">{a}</sup> mod 23 = <b className="text-primary" data-testid="key-a">{sA}</b>
          </p>
        </div>
        <div className="border border-dashed border-foreground p-3 text-sm">
          <p className="font-bold">Mallory sees</p>
          <p className="mt-2">p = 23, g = 5</p>
          <p>
            A = <b>{A}</b> (Ana to Bruno)
          </p>
          <p>
            B = <b>{B}</b> (Bruno to Ana)
          </p>
          <p className="mt-2 text-muted-foreground">Not a, not b, not the key.</p>
        </div>
        <div className="border border-foreground p-3 text-sm">
          <p className="font-bold">Bruno</p>
          <Slider label="Secret b" min={1} max={21} value={b} onChange={setB} />
          <p className="mt-2">
            Share B = 5<sup className="text-xs">{b}</sup> mod 23 = <b data-testid="share-b">{B}</b>
          </p>
          <p className="mt-2 border-t pt-2">
            Key = A<sup className="text-xs">b</sup> = {A}
            <sup className="text-xs">{b}</sup> mod 23 = <b className="text-primary" data-testid="key-b">{sB}</b>
          </p>
        </div>
      </div>
      <div className="mt-3">
        <Button pressed={broken} onClick={() => setBroken(!broken)}>
          Let Mallory brute force the toy
        </Button>
        {broken && (
          <div className="mt-3 text-sm" role="status">
            <p className="break-words font-mono text-xs">
              {tries.map((t) => `5^${t.x}=${t.value}`).join('  ')}
            </p>
            <p className="mt-2">
              After <b>{tries.length}</b> tries she finds a = <b data-testid="found">{found}</b>, so the key is {B}
              <sup className="text-xs">{found}</sup> mod 23 = <b data-testid="mallory-key">{modpow(B, found, P)}</b>.
            </p>
          </div>
        )}
      </div>
    </Figure>
  )
}

/* ----------------------------------------------------------- 7. signature */

const SIGNED = 'Dose: 5 mg once a day. Ana'
const ECDSA = { name: 'ECDSA', hash: 'SHA-256' }

export function CryptoSignature() {
  const [keys, setKeys] = useState<CryptoKeyPair | null>(null)
  const [signature, setSignature] = useState<ArrayBuffer | null>(null)
  const [signed, setSigned] = useState(SIGNED)
  const [message, setMessage] = useState(SIGNED)
  const [valid, setValid] = useState<boolean | null>(null)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    const s = subtle()
    if (!s) return setMissing(true)
    ;(async () => {
      const pair = await s.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify'])
      setSignature(await s.sign(ECDSA, pair.privateKey, utf8(SIGNED)))
      setKeys(pair)
    })()
  }, [])

  useEffect(() => {
    if (!keys || !signature) return
    let live = true
    crypto.subtle.verify(ECDSA, keys.publicKey, signature, utf8(message)).then((ok) => live && setValid(ok))
    return () => {
      live = false
    }
  }, [keys, signature, message])

  const sign = async () => {
    if (!keys) return
    setSignature(await crypto.subtle.sign(ECDSA, keys.privateKey, utf8(message)))
    setSigned(message)
  }

  return (
    <Figure
      title="Sign, tamper, verify (ECDSA P-256 in your browser)"
      caption="The signature belongs to one exact message. Change a character and verification fails; restore it and it passes again. Signing the same text twice normally gives a different signature, and both verify."
    >
      <label className="block text-sm">
        Message as received by the verifier
        <textarea rows={2} value={message} onChange={(e) => setMessage(e.target.value)} className="mt-1 block w-full border border-foreground bg-background p-2 text-base" />
      </label>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button onClick={() => setMessage(message.includes('5 mg') ? message.replace('5 mg', '50 mg') : message + '!')}>Tamper with it</Button>
        <Button onClick={() => setMessage(signed)}>Restore signed text</Button>
        <Button onClick={sign}>Sign the text in the box</Button>
      </div>
      <p className="mt-3 text-sm">Signed text: {signed}</p>
      <p className="mt-1 text-sm">Signature (64 bytes):</p>
      <p className="break-all font-mono text-xs" data-testid="signature">
        {signature ? hex(signature) : 'generated in your browser when this page runs'}
      </p>
      <p className={`mt-3 border-2 p-2 text-center font-bold ${valid === false ? 'border-dashed border-primary text-primary' : 'border-foreground'}`} role="status" data-testid="verdict">
        {valid === null ? 'Verification runs in your browser' : valid ? 'Signature VALID for this message' : 'Signature INVALID: message or signature does not match'}
      </p>
      {missing && <NoWebCrypto />}
    </Figure>
  )
}

/* ------------------------------------------------------- sequence diagram */

type Msg = { from: number; to: number; label: ReactNode; note?: string; clear?: boolean }

function Sequence({ lanes, steps, title }: { lanes: string[]; steps: (Msg | { phase: string })[]; title: string }) {
  const centre = (i: number) => ((i + 0.5) / lanes.length) * 100
  return (
    <div role="group" aria-label={title}>
      <div className="grid border-b-2 border-foreground pb-1 text-center text-sm font-bold" style={{ gridTemplateColumns: `repeat(${lanes.length}, minmax(0, 1fr))` }}>
        {lanes.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </div>
      <div className="relative pb-2">
        {lanes.map((l, i) => (
          <span key={l} aria-hidden="true" className="absolute inset-y-0 border-l border-border" style={{ left: `${centre(i)}%` }} />
        ))}
        {steps.map((step, n) => {
          if ('phase' in step)
            return (
              <p key={n} className="relative pt-4 text-sm font-bold text-primary">
                <span className="bg-background pr-2">{step.phase}</span>
              </p>
            )
          const { from, to, label, note, clear } = step
          const left = Math.min(centre(from), centre(to))
          const width = Math.abs(centre(to) - centre(from))
          const right = to > from
          const self = from === to
          return (
            <div key={n} className="relative pt-3 text-center text-sm">
              <p className="mx-auto w-fit max-w-[88%] bg-background px-1">
                <span className="sr-only">{self ? `${lanes[from]}: ` : `${lanes[from]} to ${lanes[to]}: `}</span>
                {label}
              </p>
              {note && (
                <p className="mx-auto w-fit max-w-[88%] bg-background px-1 text-xs text-muted-foreground">{note}</p>
              )}
              <div className="relative mt-1 h-3" aria-hidden="true">
                {self ? (
                  <span className="absolute top-0 h-3 w-3 -translate-x-1/2 border-2 border-foreground bg-background" style={{ left: `${centre(from)}%` }} />
                ) : (
                  <>
                    <span className={`absolute top-1.5 border-t-2 border-foreground ${clear ? 'border-dashed' : ''}`} style={{ left: `${left}%`, width: `${width}%` }} />
                    <span
                      className="absolute top-[3px] h-0 w-0 border-y-4 border-y-transparent"
                      style={
                        right
                          ? { left: `calc(${centre(to)}% - 8px)`, borderLeft: '8px solid currentColor', borderRight: 0 }
                          : { left: `${centre(to)}%`, borderRight: '8px solid currentColor', borderLeft: 0 }
                      }
                    />
                  </>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------- 8. TLS */

export function CryptoTls() {
  return (
    <Figure
      title="TLS 1.3 full handshake, one round trip"
      caption="Dashed arrows travel in clear, solid arrows are encrypted. The certificate is already encrypted. Words in capitals say which family does the work: HALF KEY, SIGNATURE or SYMMETRIC."
    >
      <Sequence
        title="TLS 1.3 handshake between browser and server"
        lanes={['Browser', 'Server']}
        steps={[
          { from: 0, to: 1, clear: true, label: <b>ClientHello</b>, note: 'HALF KEY: browser key share, algorithms, random' },
          { from: 1, to: 0, clear: true, label: <b>ServerHello</b>, note: 'HALF KEY: server key share' },
          { phase: 'Both now derive handshake keys (HKDF)' },
          { from: 1, to: 0, label: <b>EncryptedExtensions, Certificate</b>, note: 'name and public key, signed by a CA' },
          { from: 1, to: 0, label: <b>CertificateVerify</b>, note: 'SIGNATURE over the handshake so far' },
          { from: 1, to: 0, label: <b>Finished</b>, note: 'SYMMETRIC: MAC over the handshake' },
          { phase: 'Browser checks chain, name, dates, signature, MAC' },
          { from: 0, to: 1, label: <b>Finished</b>, note: 'SYMMETRIC: MAC over the handshake' },
          { from: 0, to: 1, label: <b>Application data</b>, note: 'SYMMETRIC: AEAD' },
          { from: 1, to: 0, label: <b>Application data</b>, note: 'SYMMETRIC: AEAD' },
        ]}
      />
    </Figure>
  )
}

/* ------------------------------------------------------------ 9. envelope */

export function CryptoEnvelope() {
  return (
    <Figure
      title="Envelope encryption: write path and read path"
      caption="The thick boxes are the KEK, which stays inside the key service. Only 32-byte data keys and their wrapped forms travel to it; the file itself never does."
    >
      <div className="grid gap-8 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-center font-bold">Write</p>
          <Box>Generate a random DEK for this file</Box>
          <Down />
          <Box>Encrypt the file with the DEK (in the application)</Box>
          <Down />
          <Box strong>Key service wraps the DEK with the KEK</Box>
          <Down />
          <Box dashed>
            Store: <b>ciphertext + nonce + wrapped DEK</b>
          </Box>
          <Down />
          <Box>Erase the plain DEK</Box>
        </div>
        <div>
          <p className="mb-2 text-center font-bold">Read</p>
          <Box dashed>
            Load: <b>ciphertext + nonce + wrapped DEK</b>
          </Box>
          <Down />
          <Box>Send the wrapped DEK to the key service, with the caller&apos;s identity</Box>
          <Down />
          <Box strong>Key service checks policy, logs, unwraps with the KEK</Box>
          <Down />
          <Box>Decrypt the file with the DEK (in the application)</Box>
          <Down />
          <Box>Erase the plain DEK</Box>
        </div>
      </div>
      <div className="mt-6 border border-foreground p-3 text-center text-sm">
        <p className="font-bold">Several readers</p>
        <p>One ciphertext · wrapped DEK for Ana · wrapped DEK for Bruno (same DEK inside)</p>
      </div>
    </Figure>
  )
}

/* ----------------------------------------------------------- 9. rotation */

const SIZES = [1e4, 1e5, 1e6, 1e7, 1e8, 1e9]
const WRAPPED = 80 // bytes: HPKE/X25519 wrapping of a 32-byte key, as in the Python example
const RATE = 100e6 // bytes per second, assumed

function bytes(n: number) {
  const units = ['B', 'kB', 'MB', 'GB', 'TB', 'PB']
  let i = 0
  while (n >= 1000 && i < units.length - 1) {
    n /= 1000
    i++
  }
  return `${n >= 100 ? Math.round(n) : Number(n.toFixed(1))} ${units[i]}`
}

function duration(seconds: number) {
  if (seconds < 1) return 'under a second'
  if (seconds < 120) return `about ${Math.round(seconds)} seconds`
  if (seconds < 7200) return `about ${Math.round(seconds / 60)} minutes`
  if (seconds < 172800) return `about ${Math.round(seconds / 3600)} hours`
  if (seconds < 730 * 86400) return `about ${Math.round(seconds / 86400).toLocaleString('en-US')} days`
  return `about ${(seconds / (365.25 * 86400)).toFixed(1)} years`
}

export function CryptoRotation() {
  const [exponent, setExponent] = useState(6)
  const [size, setSize] = useState(2)
  const files = 10 ** exponent
  const direct = files * SIZES[size]
  const envelope = files * WRAPPED

  return (
    <Figure
      title="Replacing the top key: what has to be rewritten"
      caption="Assumptions, illustrative: each wrapped key is 80 bytes, data moves at 100 MB per second on one stream, and per-request latency, API limits and fees are ignored (for millions of small files these often dominate). Bars are to the same linear scale."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Number of files" min={3} max={8} value={exponent} onChange={setExponent} show={files.toLocaleString('en-US')} />
        <Slider label="Average file size" min={0} max={5} value={size} onChange={setSize} show={bytes(SIZES[size])} />
      </div>
      {[
        ['One key for everything: decrypt and re-encrypt all data', direct, 'direct'] as const,
        ['Envelope: rewrap the data keys only', envelope, 'envelope'] as const,
      ].map(([label, n, id]) => (
        <div key={id} className="mt-4 text-sm">
          <p>{label}</p>
          <div className="mt-1 h-4 border-b border-foreground">
            <div className={`h-full ${id === 'direct' ? 'bg-foreground' : 'bg-primary'}`} style={{ width: `${(n / direct) * 100}%`, minWidth: 2 }} />
          </div>
          <p className="mt-1">
            <b data-testid={`bytes-${id}`}>{bytes(n)}</b>, {duration(n / RATE)}
          </p>
        </div>
      ))}
      <p className="mt-3 text-sm" role="status">
        Direct re-encryption rewrites <b data-testid="ratio">{Math.round(direct / envelope).toLocaleString('en-US')}</b> times more data. Rewrapping does not help if a data key itself leaked.
      </p>
    </Figure>
  )
}

/* ------------------------------------------------------------- 10. shamir */

const Q = 17
const mod = (n: number) => ((n % Q) + Q) % Q
const inverse = (n: number) => {
  for (let i = 1; i < Q; i++) if (mod(n * i) === 1) return i
  return 0
}
const at = (x: number) => 40 + x * 19
const up = (y: number) => 320 - y * 19

export function CryptoShamir() {
  const [secret, setSecret] = useState(11)
  const [slope, setSlope] = useState(5)
  const [chosen, setChosen] = useState([true, true, false])

  const shares = [1, 2, 3].map((x) => ({ x, y: mod(secret + slope * x) }))
  const picked = shares.filter((_, i) => chosen[i])

  let recovered: { s: number; a: number } | null = null
  if (picked.length >= 2) {
    const [p, q] = picked
    const a = mod((q.y - p.y) * inverse(mod(q.x - p.x)))
    recovered = { a, s: mod(p.y - a * p.x) }
  }
  const candidates =
    picked.length === 1
      ? Array.from({ length: Q }, (_, s) => ({ s, a: mod((picked[0].y - s) * inverse(picked[0].x)) }))
      : []

  const randomSlope = () => {
    const byte = new Uint8Array(1)
    do crypto.getRandomValues(byte)
    while (byte[0] >= 255) // 255 = 15 * 17, so the remainder is uniform
    setSlope(byte[0] % Q)
  }

  return (
    <Figure
      title="Shamir 2-of-3 over the integers modulo 17 (toy)"
      caption="Choose which shares are present. Two recover the secret at x = 0. With one, every one of the 17 secrets is still matched by exactly one slope. The real scheme works the same way in a much larger finite field."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Secret s" min={0} max={16} value={secret} onChange={setSecret} />
        <Slider label="Random slope a" min={0} max={16} value={slope} onChange={setSlope} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {shares.map((s, i) => (
          <Button key={s.x} pressed={chosen[i]} onClick={() => setChosen(chosen.map((c, j) => (j === i ? !c : c)))}>
            Share {s.x}: ({s.x}, {s.y})
          </Button>
        ))}
        <Button onClick={randomSlope}>New random slope</Button>
      </div>
      <svg viewBox="0 0 360 360" className="mx-auto mt-3 block w-full max-w-[26rem]" fontSize="14" fill="currentColor" role="img">
        <title>Grid of points modulo 17 showing the selected shares and the secret on the vertical axis at x equals zero</title>
        {Array.from({ length: Q * Q }, (_, i) => (
          <circle key={i} cx={at(i % Q)} cy={up(Math.floor(i / Q))} r="1.2" className="fill-muted-foreground" />
        ))}
        {[0, 4, 8, 12, 16].map((v) => (
          <g key={v}>
            <text x={at(v)} y={340} textAnchor="middle">{v}</text>
            <text x={26} y={up(v) + 5} textAnchor="end">{v}</text>
          </g>
        ))}
        <text x={at(8)} y={356} textAnchor="middle">holder x</text>
        <text x={4} y={up(14) + 5}>y</text>
        {recovered &&
          Array.from({ length: Q - 1 }, (_, i) => i + 1).map((x) => (
            <circle key={x} cx={at(x)} cy={up(mod(recovered.s + recovered.a * x))} r="4" fill="white" stroke="currentColor" strokeWidth="1.2" />
          ))}
        {candidates.map(({ s }) => (
          <circle key={s} cx={at(0)} cy={up(s)} r="5" fill="white" className="stroke-primary" strokeWidth="2" />
        ))}
        {picked.map((p) => (
          <rect key={p.x} x={at(p.x) - 7} y={up(p.y) - 7} width="14" height="14" />
        ))}
        {recovered && <circle cx={at(0)} cy={up(recovered.s)} r="8" className="fill-primary" />}
      </svg>
      <p className="mt-2 text-sm">Filled squares: shares present. Filled circle: recovered secret. Hollow circles on the left edge: secrets still possible. Small rings: the rest of the recovered line.</p>
      <div className="mt-2 border border-foreground p-3 text-sm" role="status" data-testid="shamir-result">
        {recovered ? (
          <p>
            Recovered: s = <b data-testid="recovered">{recovered.s}</b> (slope {recovered.a}), from {picked.length} shares.
          </p>
        ) : picked.length === 1 ? (
          <>
            <p>
              One share. <b data-testid="candidates">{candidates.length}</b> secrets possible, each with its own slope:
            </p>
            <p className="mt-1 font-mono text-xs">{candidates.map((c) => `s=${c.s}:a=${c.a}`).join('  ')}</p>
          </>
        ) : (
          <p>No shares. Nothing is known.</p>
        )}
      </div>
    </Figure>
  )
}

/* ------------------------------------------------------------ 11. passkey */

export function CryptoPasskey() {
  return (
    <Figure
      title="Passkey registration and login (WebAuthn)"
      caption="The private key and the fingerprint or face check stay in the right-hand column. What reaches the server is a public key once, and afterwards only signatures over fresh challenges."
    >
      <Sequence
        title="WebAuthn registration and authentication"
        lanes={['Server', 'Browser', 'Authenticator']}
        steps={[
          { phase: 'Registration' },
          { from: 0, to: 1, label: 'Random challenge, RP ID, user id' },
          { from: 1, to: 1, label: 'Checks RP ID against the page’s domain' },
          { from: 1, to: 2, label: 'RP ID, hash of clientDataJSON' },
          { from: 2, to: 2, label: 'User gesture, then a new key pair for this RP ID' },
          { from: 2, to: 1, label: 'Credential ID, public key, authenticatorData' },
          { from: 1, to: 0, label: 'The above plus clientDataJSON' },
          { from: 0, to: 0, label: 'Checks challenge and origin; stores the public key' },
          { phase: 'Login' },
          { from: 0, to: 1, label: 'New random challenge, RP ID' },
          { from: 1, to: 2, label: 'RP ID, hash of clientDataJSON (type, challenge, origin)' },
          { from: 2, to: 2, label: 'User gesture unlocks the private key' },
          { from: 2, to: 1, label: <>Signature over authenticatorData ‖ SHA-256(clientDataJSON)</> },
          { from: 1, to: 0, label: 'Signature, authenticatorData, clientDataJSON' },
          { from: 0, to: 0, label: 'Checks challenge, origin, RP ID hash, flags, signature' },
        ]}
      />
    </Figure>
  )
}

/* ----------------------------------------------------------- 11. phishing */

const RP_ID = 'notes.example'
const REAL = 'https://notes.example'
const FAKE = 'https://notes-example.login.test'
const CHALLENGE = 'ZnJlc2gtY2hhbGxlbmdl' // fixed here; a server must generate a new random one each time

/** The browser rule, simplified: the RP ID is the page's host or a parent domain of it. */
const rpIdAllowed = (rpId: string, origin: string) => {
  const host = new URL(origin).hostname
  return host === rpId || host.endsWith(`.${rpId}`)
}

async function passkeyTrial() {
  const s = crypto.subtle
  const pair = await s.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify'])
  const rpIdHash = new Uint8Array(await s.digest('SHA-256', utf8(RP_ID)))
  const run = async (origin: string) => {
    const clientData = utf8(JSON.stringify({ type: 'webauthn.get', challenge: CHALLENGE, origin }))
    const authData = concat(rpIdHash, new Uint8Array([0x05, 0, 0, 0, 1])) // flags: user present and verified
    const signedBytes = concat(authData, new Uint8Array(await s.digest('SHA-256', clientData)))
    const signature = await s.sign(ECDSA, pair.privateKey, signedBytes)
    const signatureOk = await s.verify(ECDSA, pair.publicKey, signature, signedBytes)
    const originOk = JSON.parse(new TextDecoder().decode(clientData)).origin === REAL
    return { signatureOk, originOk, accepted: signatureOk && originOk }
  }
  return { real: await run(REAL), relayed: await run(FAKE) }
}

const GUESSES = ['123456', 'password', 'qwerty', 'sunshine', 'football', 'ana1990', 'letmein']

async function databaseTrial() {
  const s = crypto.subtle
  const salt = 'k9f2' // toy: a real salt is longer and random
  const h = async (p: string) => hex(await s.digest('SHA-256', utf8(salt + p)))
  const stored = await h('sunshine')
  let cracked = ''
  let tries = 0
  for (const guess of GUESSES) {
    tries++
    if ((await h(guess)) === stored) {
      cracked = guess
      break
    }
  }
  // TOTP-style code from the stolen seed, for a fixed example time step
  const key = await s.importKey('raw', utf8('12345678901234567890'), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign'])
  const counter = new Uint8Array(8)
  counter[7] = 1
  const mac = new Uint8Array(await s.sign('HMAC', key, counter))
  const o = mac[19] & 15
  const num = ((mac[o] & 127) << 24) | (mac[o + 1] << 16) | (mac[o + 2] << 8) | mac[o + 3]
  return { cracked, tries, code: String(num % 1_000_000).padStart(6, '0') }
}

type Scenario = 'real' | 'fake' | 'db'
type Outcome = [method: string, what: string, taken: string]

const outcomes: Record<Scenario, { setup: string; rows: Outcome[] }> = {
  real: {
    setup: 'Ana logs in at https://notes.example. Mallory watches the network and sees only TLS.',
    rows: [
      ['Password', 'The password itself reaches the server, inside TLS.', 'No'],
      ['One-time code', 'The code reaches the server, inside TLS.', 'No'],
      ['Passkey', 'Only a signature over this challenge and origin reaches the server.', 'No'],
    ],
  },
  fake: {
    setup: 'Ana is lured to https://notes-example.login.test, a copy run by Mallory, and tries to log in.',
    rows: [
      ['Password', 'Ana types it into the copy. Mallory now has it and can reuse it.', 'Yes, if it is the only factor'],
      ['One-time code', 'Ana types the code too. Mallory forwards it to the real site while it is valid.', 'Yes'],
      ['Passkey', 'The browser refuses RP ID notes.example on this domain. Mallory gets nothing to forward.', 'No'],
    ],
  },
  db: {
    setup: 'Mallory copies the service’s user database.',
    rows: [
      ['Password', 'A salted hash, which she can attack offline by guessing.', 'Yes, for guessable passwords'],
      ['One-time code', 'The shared seed, which the server needs in readable form to check codes.', 'Second factor lost'],
      ['Passkey', 'A public key. It verifies signatures and cannot create them.', 'No'],
    ],
  },
}

export function CryptoPhishing() {
  const [scenario, setScenario] = useState<Scenario>('fake')
  const [passkey, setPasskey] = useState<Awaited<ReturnType<typeof passkeyTrial>> | null>(null)
  const [db, setDb] = useState<Awaited<ReturnType<typeof databaseTrial>> | null>(null)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    if (!subtle()) return setMissing(true)
    passkeyTrial().then(setPasskey)
    databaseTrial().then(setDb)
  }, [])

  const verdict = (ok: boolean) => (ok ? 'yes' : 'no')

  return (
    <Figure
      title="Three attacks, three ways to log in"
      caption="Switch scenarios. The passkey checks and the database attack run in your browser with real Web Crypto; the site names, password and seed are made up, and the RP ID rule is simplified."
    >
      <div className="flex flex-wrap gap-2">
        {([['real', 'Real site'], ['fake', 'Lookalike site'], ['db', 'Stolen database']] as const).map(([id, label]) => (
          <Button key={id} pressed={scenario === id} onClick={() => setScenario(id)}>
            {label}
          </Button>
        ))}
      </div>
      <p className="mt-3 break-words text-sm" role="status">{outcomes[scenario].setup}</p>
      {outcomes[scenario].rows.map(([method, what, taken]) => (
        <div key={method} className="grid gap-x-4 gap-y-1 border-t py-2 text-sm sm:grid-cols-[7rem_minmax(0,1fr)_10rem]">
          <span className="font-bold">{method}</span>
          <span>{what}</span>
          <span className={taken === 'No' ? '' : 'font-bold text-primary'}>Mallory gets in: {taken}</span>
        </div>
      ))}
      <div className="border border-foreground p-3 font-mono text-xs" data-testid="computed">
        {scenario === 'real' && (
          <p>
            {passkey ? `signature valid: ${verdict(passkey.real.signatureOk)} · origin is ${REAL}: ${verdict(passkey.real.originOk)} · login accepted: ${verdict(passkey.real.accepted)}` : 'computed in your browser'}
          </p>
        )}
        {scenario === 'fake' && (
          <>
            <p>
              RP ID {RP_ID} allowed on {FAKE}: {verdict(rpIdAllowed(RP_ID, FAKE))}
            </p>
            <p className="mt-1">
              {passkey
                ? `Even if a signature naming that origin reached the real server: signature valid: ${verdict(passkey.relayed.signatureOk)} · origin matches: ${verdict(passkey.relayed.originOk)} · accepted: ${verdict(passkey.relayed.accepted)}`
                : 'computed in your browser'}
            </p>
          </>
        )}
        {scenario === 'db' && (
          <p>
            {db
              ? `Toy attack on a fast salted hash: password "${db.cracked}" found after ${db.tries} guesses. Code computed from the stolen seed: ${db.code}. Passkey row holds no signing key.`
              : 'computed in your browser'}
          </p>
        )}
      </div>
      {missing && <NoWebCrypto />}
    </Figure>
  )
}

/* -------------------------------------------------------------- 13. whole */

const secrets = [
  ['Ana’s passkey private key', 'Her device, or her synced credential manager', 'With a way to unlock it, she can log in as Ana on this one site.'],
  ['Passkey public key', 'The service database', 'Nothing useful: it cannot sign.'],
  ['Server’s TLS private key', 'The server or an HSM', 'She can impersonate the site until the certificate is revoked or expires. Past recorded sessions stay closed.'],
  ['CA private key', 'The certificate authority', 'She can issue false certificates. Public logs make them harder to use unnoticed.'],
  ['TLS session keys', 'Memory of both ends, for one connection', 'That connection.'],
  ['Ciphertext and wrapped DEKs', 'Database and backups', 'Nothing readable without the unwrapping key.'],
  ['One DEK', 'Memory, while reading or writing', 'That one file.'],
  ['KEK (server-side design)', 'Inside the KMS or HSM', 'It cannot be read out. Credentials allowed to call Decrypt are as good: every file they can ask for.'],
  ['Ana’s private key (end-to-end design)', 'Her devices', 'With the database too, every file wrapped for Ana.'],
  ['One recovery share', 'One of three places', 'Nothing.'],
  ['Two recovery shares', 'Two of three places', 'The recovery key.'],
]

export function CryptoWhole() {
  return (
    <Figure
      title="Every secret in Ana’s story: where it lives and what its theft buys"
      caption="Compare the right-hand column row by row. A good design keeps each entry narrow. The widest ones, the KMS permission and the certificate authority, deserve the most attention."
    >
      <div className="hidden grid-cols-[1fr_1fr_1.4fr] gap-x-4 border-b-2 border-foreground pb-1 text-sm font-bold sm:grid">
        <span>Secret or object</span>
        <span>Where it lives</span>
        <span>If Mallory steals it</span>
      </div>
      {secrets.map(([what, where, theft]) => (
        <div key={what} className="grid gap-x-4 gap-y-1 border-b py-2 text-sm sm:grid-cols-[1fr_1fr_1.4fr]">
          <span className="font-bold">{what}</span>
          <span>
            <span className="text-muted-foreground sm:hidden">Lives: </span>
            {where}
          </span>
          <span>
            <span className="text-muted-foreground sm:hidden">If stolen: </span>
            {theft}
          </span>
        </div>
      ))}
    </Figure>
  )
}
