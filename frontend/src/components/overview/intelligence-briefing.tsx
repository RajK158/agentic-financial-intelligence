'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Calculator, FileText, HelpCircle, Sparkles } from 'lucide-react'
import { asOfShort } from '@/lib/finance/demo-data'
import { formatCurrency } from '@/lib/finance/format'
import { getAttentionItems, getSignalBrief } from '@/lib/finance/selectors'
import type { CaseArithmetic, InvestigationCase } from '@/lib/finance/types'
import { cn } from '@/lib/utils'

const severityMarker: Record<'high' | 'medium' | 'low', { dot: string; label: string }> = {
  high: { dot: 'bg-signal', label: 'High' },
  medium: { dot: 'bg-signal-bright', label: 'Medium' },
  low: { dot: 'bg-paper/45', label: 'Low' },
}

const statusTone: Record<string, string> = {
  'In investigation': 'border-cobalt-bright/40 bg-cobalt/25 text-cobalt-bright',
  Open: 'border-signal-bright/40 bg-signal/20 text-signal-bright',
  Watching: 'border-white/15 bg-white/[0.05] text-paper/70',
  Active: 'border-cobalt-bright/40 bg-cobalt/25 text-cobalt-bright',
  'Needs your input': 'border-signal-bright/40 bg-signal/20 text-signal-bright',
  Resolved: 'border-white/15 bg-white/[0.05] text-paper/70',
}

const stepDot: Record<'cobalt' | 'ink' | 'signal', string> = {
  cobalt: 'bg-cobalt-bright',
  ink: 'bg-paper/65',
  signal: 'bg-signal-bright',
}

function ArithmeticStrip({ arithmetic }: { arithmetic: CaseArithmetic }) {
  const term = (entry: { value: number; label: string }) => (
    <span className="inline-flex items-baseline gap-1.5">
      <span className="tnum text-[13px] font-medium text-paper">
        {formatCurrency(entry.value, { cents: true })}
      </span>
      <span className="text-[11px] text-paper/65">{entry.label}</span>
    </span>
  )

  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-white/10 pt-2.5">
      <p className="eyebrow flex shrink-0 items-center gap-1.5 text-paper/65">
        <Calculator className="size-3.5 text-cobalt-bright" aria-hidden="true" />
        Checked arithmetic
      </p>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        {term(arithmetic.left)}
        <span className="text-[13px] text-paper/55" aria-hidden="true">
          &minus;
        </span>
        {term(arithmetic.right)}
        <span className="text-[13px] text-paper/55" aria-hidden="true">
          =
        </span>
        <span className="inline-flex items-baseline gap-1.5">
          <span className="tnum text-[13px] font-semibold text-signal-bright">
            {formatCurrency(arithmetic.result.value, { cents: true })}
          </span>
          <span className="text-[11px] text-paper/70">{arithmetic.result.label}</span>
        </span>
      </div>
    </div>
  )
}

function AgentTrail({ investigation }: { investigation: InvestigationCase }) {
  const [activeStep, setActiveStep] = useState(investigation.steps.length - 1)
  const step = investigation.steps[activeStep] ?? investigation.steps[0]

  return (
    <div className="flex min-w-0 flex-col border-t border-white/10 pt-3 md:border-l md:border-t-0 md:pl-4 md:pt-0">
      <div className="flex items-baseline justify-between gap-2">
        <p className="eyebrow text-paper/65">Simulated agent trail</p>
        <span className="tnum text-[10px] uppercase tracking-[0.08em] text-paper/70">
          <span className="sr-only">{investigation.steps.length} steps · </span>
          {investigation.id}
        </span>
      </div>
      <p className="sr-only">Select a step to see what that agent did.</p>

      <ol className="mt-1.5 flex flex-col gap-0.5" aria-label="Agent steps">
        {investigation.steps.map((entry, index) => {
          const selected = index === activeStep
          return (
            <li key={`${investigation.id}-${index}`}>
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveStep(index)}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-md px-2 py-1 text-left transition-colors',
                  selected ? 'bg-white/[0.09]' : 'hover:bg-white/[0.05]',
                )}
              >
                <span
                  className={cn(
                    'flex size-4 shrink-0 items-center justify-center rounded-full border',
                    selected ? 'border-cobalt-bright bg-cobalt/35' : 'border-white/20',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'size-1.5 rounded-full',
                      stepDot[entry.tone],
                      !selected && 'opacity-70',
                    )}
                  />
                </span>
                <span
                  className={cn(
                    'min-w-0 flex-1 truncate text-[12px] font-medium',
                    selected ? 'text-paper' : 'text-paper/70',
                  )}
                >
                  {entry.agent}
                </span>
                <span className="tnum shrink-0 text-[10px] text-paper/65">{entry.time}</span>
              </button>
            </li>
          )
        })}
      </ol>

      <div className="mt-1.5 rounded-md border border-white/10 bg-black/20 px-3 py-2">
        <p className="text-[12px] leading-relaxed text-paper/80">
          <span className="sr-only">
            {step.agent} at {step.time}:{' '}
          </span>
          {step.detail}
        </p>
      </div>
    </div>
  )
}

export function IntelligenceBriefing({
  activeId,
  onSelect,
  className,
}: {
  activeId: string
  onSelect: (id: string) => void
  className?: string
}) {
  const signals = getAttentionItems()
  const brief = getSignalBrief(activeId)
  const { anomaly, investigation } = brief
  const severity = severityMarker[anomaly.severity]
  const status = anomaly.status
  const evidence = investigation?.evidence ?? [anomaly.evidence]
  const openQuestion = investigation?.openQuestion ?? anomaly.openQuestion

  return (
    <section
      aria-labelledby="briefing-heading"
      className={cn('relative overflow-hidden rounded-xl bg-navy text-paper', className)}
    >
      <div aria-hidden="true" className="absolute inset-0 bg-grid-dark opacity-90" />
      <div className="relative flex h-full flex-col p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <span className="flex size-5 items-center justify-center rounded-md bg-cobalt/35">
              <Sparkles className="size-3 text-cobalt-bright" aria-hidden="true" />
            </span>
            <h2 id="briefing-heading" className="eyebrow text-paper/70">
              Intelligence brief
            </h2>
            <span className="rounded-full border border-white/12 bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-paper/65">
              Illustrative · not live
            </span>
          </div>
          <p className="tnum text-[11px] text-paper/70">Briefed {asOfShort} · 06:30</p>
        </div>

        <div role="group" aria-label="Choose a signal brief" className="mt-2.5 flex flex-wrap gap-1.5">
          {signals.map((signal) => {
            const active = signal.id === anomaly.id
            return (
              <button
                key={signal.id}
                type="button"
                aria-pressed={active}
                aria-label={`Show brief for ${signal.title} (${signal.id})`}
                onClick={() => onSelect(signal.id)}
                className={cn(
                  'inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-[11px] font-medium leading-none transition-colors',
                  active
                    ? 'border-cobalt-bright/55 bg-white/[0.1] text-paper'
                    : 'border-white/10 bg-white/[0.03] text-paper/70 hover:border-white/25 hover:text-paper',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn('size-1.5 rounded-full', severityMarker[signal.severity].dot)}
                />
                {signal.title}
              </button>
            )
          })}
        </div>

        <div className="mt-3.5 grid flex-1 gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,14.5rem)] xl:gap-5">
          <div className="flex min-w-0 flex-col">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
              <span className="tnum rounded border border-white/12 bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-medium tracking-[0.08em] text-paper/75">
                {anomaly.id}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-paper/65">
                <span aria-hidden="true" className={cn('size-2 rounded-full', severity.dot)} />
                {severity.label}
                <span className="sr-only"> priority</span>
              </span>
              <span className="h-3 w-px bg-white/15" aria-hidden="true" />
              <span className="text-[12px] text-paper/75">{anomaly.subject}</span>
              <span className="tnum text-[13px] font-medium text-paper">{anomaly.amountLabel}</span>
              <span
                className={cn(
                  'inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em]',
                  statusTone[status] ?? 'border-white/15 bg-white/[0.05] text-paper/70',
                )}
              >
                {status}
              </span>
            </div>

            <p className="mt-2 max-w-xl font-serif text-[1.5rem] italic leading-[1.16] tracking-[-0.01em] text-paper text-balance sm:text-[1.7rem]">
              {investigation?.finding ?? anomaly.detail}
            </p>

            {openQuestion && !openQuestion.startsWith('None') ? (
              <div className="mt-2.5 flex max-w-xl items-start gap-2.5 rounded-md border border-white/10 bg-white/[0.04] px-3 py-2">
                <HelpCircle className="mt-0.5 size-3.5 shrink-0 text-cobalt-bright" aria-hidden="true" />
                <p className="text-xs leading-relaxed text-paper/80">
                  <span className="font-medium text-paper">Open question · </span>
                  {openQuestion}
                </p>
              </div>
            ) : null}

            <div className="mt-2.5 flex max-w-xl flex-wrap items-center gap-x-2 gap-y-1.5">
              <p className="eyebrow mr-1 text-paper/65">Evidence</p>
              <ul className="contents">
                {evidence.map((item) => (
                  <li
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded border border-white/10 bg-white/[0.035] px-2 py-1 text-[11px] leading-tight text-paper/75"
                  >
                    <FileText className="size-3 shrink-0 text-paper/70" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {investigation ? (
            <AgentTrail key={investigation.id} investigation={investigation} />
          ) : (
            <div className="flex min-w-0 flex-col border-t border-white/10 pt-3 md:border-l md:border-t-0 md:pl-4 md:pt-0">
              <p className="eyebrow text-paper/65">Simulated agent trail</p>
              <p className="mt-2 rounded-md border border-dashed border-white/15 px-3 py-3 text-xs leading-relaxed text-paper/70">
                No case opened — below the escalation threshold, so it stays on watch.
              </p>
            </div>
          )}
        </div>

        {investigation?.arithmetic ? <ArithmeticStrip arithmetic={investigation.arithmetic} /> : null}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-white/10 pt-2.5">
          <p className="text-[11px] leading-relaxed text-paper/70">
            Illustrative workflow · no AI runs.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            {investigation ? (
              <Link
                href="/investigations"
                className="inline-flex items-center gap-1.5 rounded-sm text-xs font-medium text-cobalt-bright transition-colors hover:text-paper"
              >
                Open case file
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            ) : null}
            <Link
              href={brief.href}
              className="inline-flex items-center gap-1.5 rounded-sm text-xs font-medium text-paper/75 transition-colors hover:text-paper"
            >
              {brief.linkLabel}
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
