'use client'

import Link from 'next/link'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { bills, monitoringFeed } from '@/lib/finance/demo-data'
import { formatCurrency } from '@/lib/finance/format'
import { cn } from '@/lib/utils'

const eventDot: Record<'ok' | 'info' | 'signal', string> = {
  ok: 'bg-cobalt',
  info: 'bg-ink/35',
  signal: 'bg-signal',
}

export function MonitoringPanel({ className }: { className?: string }) {
  const feedPreview = monitoringFeed.slice(0, 3)

  return (
    <section
      aria-labelledby="monitoring-heading"
      className={cn(
        'flex flex-col rounded-xl border border-ink/12 bg-surface p-4 sm:p-5',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
        <p className="eyebrow whitespace-nowrap text-ink/65">Monitoring</p>
        <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-dashed border-ink/20 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em] text-ink/65">
          <span className="size-1.5 rounded-full bg-ink/40" aria-hidden="true" />
          Illustrative
        </span>
      </div>
      <h2 id="monitoring-heading" className="mt-1.5 text-[15px] font-medium text-ink">
        Next outflows
      </h2>

      <ul className="mt-3 flex-1 divide-y divide-ink/8 border-y border-ink/10">
        {bills.map((bill) => {
          const dueDetail = bill.dueSub.replace(/^Minimum · /, '').replace(/ balance$/, ' owed')
          return (
            <li key={bill.id} className="flex items-start justify-between gap-1.5 py-2">
              <span className="min-w-0">
                <span className="block truncate text-[11.5px] font-medium text-ink">{bill.name}</span>
                <span className="mt-0.5 block text-[11px] leading-snug text-ink/65">
                  <span className="tnum font-medium text-ink/75">{bill.due}</span> · {dueDetail}
                </span>
              </span>
              <span className="tnum shrink-0 whitespace-nowrap pt-0.5 text-right text-[11.5px] font-medium text-ink">
                {formatCurrency(bill.amount, { cents: true })}
                {bill.amountNote ? (
                  <span className="ml-1 text-[10px] font-normal uppercase tracking-[0.04em] text-ink/65">
                    {bill.amountNote}
                  </span>
                ) : null}
              </span>
            </li>
          )
        })}
      </ul>

      <details className="group mt-3 border-t border-ink/10 pt-2">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-sm py-1 text-ink/70 transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
          <span className="eyebrow whitespace-nowrap text-ink/65">Monitor feed</span>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium">
            {feedPreview.length} events
            <ChevronDown
              className="size-3.5 transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </span>
        </summary>
        <ul className="mt-1.5 space-y-1.5">
          {feedPreview.map((event) => (
            <li key={event.id} className="flex items-start gap-2.5 text-[11.5px] leading-snug text-ink/75">
              <span
                aria-hidden="true"
                className={cn('mt-1 size-1.5 shrink-0 rounded-full', eventDot[event.tone])}
              />
              <span className="min-w-0 flex-1">{event.label}</span>
              <span className="shrink-0 text-[10px] uppercase tracking-[0.06em] text-ink/65">
                {event.time}
              </span>
            </li>
          ))}
        </ul>
      </details>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 pt-2.5">
        <p className="text-[11px] leading-relaxed text-ink/65">
          Not running · nothing syncs, alerts or scans.
        </p>
        <Link
          href="/monitoring"
          className="inline-flex items-center gap-1.5 rounded-sm text-xs font-medium text-ink transition-colors hover:text-cobalt"
        >
          Open monitoring
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
