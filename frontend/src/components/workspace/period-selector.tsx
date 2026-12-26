'use client'

import { useWorkspace } from '@/components/workspace/workspace-provider'
import { PERIOD_OPTIONS } from '@/lib/finance/selectors'
import { cn } from '@/lib/utils'

export function PeriodSelector() {
  const { period, setPeriod } = useWorkspace()

  return (
    <div className="flex items-center gap-3">
      <span id="period-label" className="eyebrow text-ink/40">
        Period
      </span>
      <div
        role="group"
        aria-labelledby="period-label"
        className="inline-flex rounded-md border border-ink/12 bg-surface p-0.5"
      >
        {PERIOD_OPTIONS.map((option) => {
          const active = period === option.key
          return (
            <button
              key={option.key}
              type="button"
              aria-pressed={active}
              onClick={() => setPeriod(option.key)}
              title={`Show the last ${option.months} ${option.months === 1 ? 'month' : 'months'}`}
              className={cn(
                'tnum h-7 min-w-10 rounded px-2.5 text-xs font-medium transition-colors',
                active ? 'bg-navy text-paper' : 'text-ink/65 hover:bg-ink/[0.05] hover:text-ink',
              )}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
