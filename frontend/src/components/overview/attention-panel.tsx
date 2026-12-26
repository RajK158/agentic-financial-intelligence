'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getAttentionItems } from '@/lib/finance/selectors'
import type { Severity } from '@/lib/finance/types'
import { cn } from '@/lib/utils'

const severityStyle: Record<Severity, { dot: string; label: string }> = {
  high: { dot: 'bg-signal', label: 'High' },
  medium: { dot: 'bg-signal/60', label: 'Medium' },
  low: { dot: 'bg-ink/35', label: 'Low' },
}

export function AttentionPanel({
  activeId,
  onSelect,
  className,
}: {
  activeId: string
  onSelect: (id: string) => void
  className?: string
}) {
  const items = getAttentionItems()

  return (
    <section
      aria-labelledby="attention-heading"
      className={cn(
        'flex flex-col rounded-xl border border-ink/12 bg-surface p-4 sm:p-5',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow text-ink/65">Attention queue</p>
          <h2 id="attention-heading" className="mt-1 text-[15px] font-medium text-ink">
            Signals worth a look
          </h2>
        </div>
        <span className="tnum inline-flex shrink-0 items-center gap-1.5 rounded-full border border-ink/12 bg-paper px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.1em] text-ink/65">
          <span className="size-1.5 rounded-full bg-signal" aria-hidden="true" />
          {items.length} signals
        </span>
      </div>

      <ul className="-mx-2 mt-2 flex flex-1 flex-col divide-y divide-ink/10">
        {items.map((item) => {
          const active = item.id === activeId
          const statusTone =
            item.status === 'In investigation'
              ? 'text-cobalt'
              : item.status === 'Open'
                ? 'text-signal'
                : 'text-ink/65'
          return (
            <li key={item.id} className="flex flex-1">
              <button
                type="button"
                aria-pressed={active}
                aria-label={`Open brief for ${item.title}, ${item.subject}, ${item.amountLabel}`}
                onClick={() => onSelect(item.id)}
                className={cn(
                  'group relative flex h-full w-full flex-col justify-center rounded-md px-2 py-2 text-left transition-colors',
                  active ? 'bg-cobalt/[0.07]' : 'hover:bg-ink/[0.035]',
                )}
              >
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-2 left-0 w-[2px] rounded-full bg-cobalt"
                  />
                ) : null}
                <span className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'mt-1.5 size-2 shrink-0 rounded-full',
                      severityStyle[item.severity].dot,
                    )}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span
                        className={cn(
                          'text-[13px] font-medium leading-snug transition-colors',
                          active ? 'text-cobalt' : 'text-ink group-hover:text-cobalt',
                        )}
                      >
                        {item.title}
                      </span>
                      <span className="tnum shrink-0 whitespace-nowrap text-[12.5px] font-medium text-ink">
                        {item.amountLabel}
                      </span>
                    </span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-ink/65">
                      <span>{item.subject}</span>
                      <span aria-hidden="true">·</span>
                      <span className={statusTone}>{item.status}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        <span className="sr-only">Detected </span>
                        {item.detected}
                      </span>
                      <span className="sr-only">Severity: {severityStyle[item.severity].label}</span>
                    </span>
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 pt-2.5">
        <p className="text-[11px] leading-relaxed text-ink/65">
          Illustrative signals from synthetic records.
        </p>
        <Link
          href="/anomalies"
          className="inline-flex items-center gap-1.5 rounded-sm text-xs font-medium text-ink transition-colors hover:text-cobalt"
        >
          Anomaly register
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
