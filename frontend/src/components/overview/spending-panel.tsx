'use client'

import { useState } from 'react'
import { useWorkspace } from '@/components/workspace/workspace-provider'
import { formatCurrency, formatPercent, round2 } from '@/lib/finance/format'
import { getPeriodWindow, getSpendingBreakdown } from '@/lib/finance/selectors'
import type { SpendingTone } from '@/lib/finance/types'
import { cn } from '@/lib/utils'

const toneClass: Record<SpendingTone, string> = {
  ink: 'bg-ink',
  cobalt: 'bg-cobalt',
  'cobalt-70': 'bg-cobalt/70',
  'cobalt-45': 'bg-cobalt/45',
  'ink-60': 'bg-ink/60',
  'ink-45': 'bg-ink/45',
  'ink-30': 'bg-ink/30',
  'ink-20': 'bg-ink/20',
}

type AmountView = 'total' | 'monthly'

export function SpendingPanel({ className }: { className?: string }) {
  const { period } = useWorkspace()
  const [view, setView] = useState<AmountView>('total')
  const window = getPeriodWindow(period)
  const rows = getSpendingBreakdown(period)
  const months = window.months.length
  const largest = rows.reduce((current, row) => (row.share > current.share ? row : current), rows[0])
  const displayTotal = view === 'monthly' ? round2(window.expenses / months) : window.expenses

  return (
    <section
      aria-labelledby="spending-heading"
      className={cn(
        'flex flex-col rounded-xl border border-ink/12 bg-surface p-4 sm:p-5',
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="eyebrow text-ink/65">Spending mix</p>
          <h2 id="spending-heading" className="mt-1.5 text-[15px] font-medium text-ink">
            Where the money went
          </h2>
        </div>
        {months > 1 ? (
          <div
            role="group"
            aria-label="Spending amount view"
            className="inline-flex shrink-0 rounded-md border border-ink/12 bg-paper p-0.5"
          >
            {(
              [
                { key: 'total', label: 'Total' },
                { key: 'monthly', label: 'Per month' },
              ] as const
            ).map((option) => {
              const active = view === option.key
              return (
                <button
                  key={option.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setView(option.key)}
                  className={cn(
                    'h-6 rounded px-2 text-[10.5px] font-medium leading-none transition-colors',
                    active ? 'bg-navy text-paper' : 'text-ink/65 hover:bg-ink/[0.05] hover:text-ink',
                  )}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        ) : null}
      </div>

      <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="tnum text-[1.65rem] font-medium leading-none tracking-[-0.035em] text-ink">
          {formatCurrency(displayTotal)}
        </p>
        <p className="text-[11px] text-ink/65">
          {view === 'monthly' ? `Average per month · ${window.rangeLabel}` : window.rangeLabel}
        </p>
      </div>

      <div
        aria-hidden="true"
        className="mt-2.5 flex h-2.5 w-full gap-px overflow-hidden rounded-full"
      >
        {rows.map((row) => (
          <span
            key={row.name}
            className={cn('h-full', toneClass[row.tone])}
            style={{ width: `${row.share * 100}%` }}
          />
        ))}
      </div>

      <ul className="mt-2.5 flex-1 divide-y divide-ink/8 border-t border-ink/10">
        {rows.map((row) => {
          const amount = view === 'monthly' ? round2(row.amount / months) : row.amount
          return (
            <li key={row.name}>
              <div className="flex items-center gap-2 px-2 py-1.5">
                <span className="relative min-w-0 flex-1 py-0.5">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-y-0 left-0 rounded-sm opacity-[0.16]',
                      toneClass[row.tone],
                    )}
                    style={{ width: `${(row.share / largest.share) * 100}%` }}
                  />
                  <span className="relative block truncate text-[12.5px] text-ink/80">
                    {row.name}
                  </span>
                </span>
                <span className="tnum w-7 shrink-0 text-right text-[11px] text-ink/65">
                  {formatPercent(row.share, 0)}
                </span>
                <span className="tnum w-[4.5rem] shrink-0 text-right text-[12.5px] font-medium text-ink">
                  {formatCurrency(amount)}
                </span>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
