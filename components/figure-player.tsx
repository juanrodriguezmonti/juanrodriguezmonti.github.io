'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Step-by-step animation for article figures.
 *
 * The server renders the last step, so the figure says something without
 * JavaScript. It plays once when it scrolls into view, unless the reader
 * prefers reduced motion, and never loops. Readers can pause, step or scrub.
 */
export function FigurePlayer({
  label,
  steps,
  ms = 1600,
  children,
}: {
  /** What the animation shows, for the accessible name of its controls */
  label: string
  /** One short sentence per step, shown under the drawing */
  steps: string[]
  ms?: number
  children: (step: number) => ReactNode
}) {
  const last = steps.length - 1
  const [step, setStep] = useState(last)
  const [playing, setPlaying] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const touched = useRef(false)

  useEffect(() => {
    if (!root.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        seen.disconnect()
        if (touched.current) return
        setStep(0)
        setPlaying(true)
      },
      { threshold: 0.35 },
    )
    seen.observe(root.current)
    return () => seen.disconnect()
  }, [])

  useEffect(() => {
    if (!playing) return
    if (step >= last) return setPlaying(false)
    const timer = setTimeout(() => setStep(step + 1), ms)
    return () => clearTimeout(timer)
  }, [playing, step, last, ms])

  const go = (to: number) => {
    touched.current = true
    setPlaying(false)
    setStep(Math.max(0, Math.min(last, to)))
  }

  const toggle = () => {
    touched.current = true
    if (!playing && step === last) setStep(0)
    setPlaying(!playing)
  }

  const button = 'border px-3 py-1.5 text-sm hover:border-foreground disabled:opacity-40'

  return (
    <div ref={root}>
      {children(step)}

      {/* Every caption shares one grid cell, so the height never jumps */}
      <div className="mt-4 grid border-l-[3px] border-primary pl-3" aria-live={playing ? 'off' : 'polite'}>
        {steps.map((text, i) => (
          <p key={i} className={`col-start-1 row-start-1 ${i === step ? '' : 'invisible'}`} aria-hidden={i !== step}>
            {text}
          </p>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label={label}>
        <button
          type="button"
          onClick={toggle}
          className="min-w-[5.5rem] border border-foreground bg-foreground px-3 py-1.5 text-sm text-background"
        >
          {playing ? 'Pause' : step === last ? 'Replay' : 'Play'}
        </button>
        <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className={button}>
          Back
        </button>
        <button type="button" onClick={() => go(step + 1)} disabled={step === last} className={button}>
          Next
        </button>
        <input
          type="range"
          min={0}
          max={last}
          value={step}
          onChange={(e) => go(Number(e.target.value))}
          aria-label={`${label}: step`}
          aria-valuetext={steps[step]}
          className="min-w-[3rem] flex-1 accent-[hsl(var(--primary))]"
        />
        <span className="text-sm tabular-nums text-muted-foreground">
          {step + 1}/{steps.length}
        </span>
      </div>
    </div>
  )
}
