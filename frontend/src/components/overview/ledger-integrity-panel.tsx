import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { reconciliation } from '@/lib/finance/demo-data'
import { formatCurrency, formatPercent } from '@/lib/finance/format'
import { cn } from '@/lib/utils'

const markTone = {
  matched: 'bg-cobalt/80',
  timing: 'bg-ink/30',
  unresolved: 'bg-signal ring-2 ring-signal/25 ring-offset-2 ring-offset-surface',
} as const

const marks: Array<keyof typeof markTone> = [
  ...Array.from({ length: reconciliation.matched }, () => 'matched' as const),
  ...Array.from({ length: reconciliation.timing }, () => 'timing' as const),
  ...Array.from({ length: reconciliation.unresolved }, () => 'unresolved' as const),
]

export function LedgerIntegrityPanel({ className }: { className?: string }) {
  const { matched, records, timing, unresolved, unresolvedAmount, matchRate } = reconciliation

  return (
    <section
      aria-labelledby="integrity-heading"
      className={cn(
        'flex flex-col rounded-xl border border-ink/12 bg-surface p-4 sm:p-5',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-1.5 gap-y-1.5">
        <p className="eyebrow whitespace-nowrap text-[10px] tracking-[0.12em] text-ink/65">
          Ledger integrity
        </p>
        <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-signal/25 bg-signal/[0.07] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em] text-signal">
          <span className="size-1.5 rounded-full bg-signal" aria-hidden="true" />
          {unresolved} unresolved
        </span>
      </div>

      <h2 id="integrity-heading" className="mt-2 flex items-end gap-2">
        <span className="tnum text-[2.1rem] font-medium leading-none tracking-[-0.04em] text-ink">
          {formatPercent(matchRate)}
        </span>
        <span className="pb-0.5 text-[11px] font-normal leading-snug text-ink/65">
          match rate
          <br />
          across {records} records
        </span>
      </h2>
      <div
        role="img"
        aria-label={`${records} ledger records: ${matched} matched, ${timing} timing differences and ${unresolved} unresolved.`}
        className="mt-2.5 grid w-full max-w-[22rem] gap-1"
        style={{ gridTemplateColumns: 'repeat(16, minmax(0, 1fr))' }}
      >
        {marks.map((mark, index) => (
          <span
            key={index}
            aria-hidden="true"
            className={cn('aspect-square w-full rounded-full', markTone[mark])}
          />
        ))}
      </div>

      <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-ink/65">
        <li className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-cobalt/80" />
          {matched} matched
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-ink/30" />
          {timing} timing
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
          {unresolved} unresolved
        </li>
      </ul>
      <p className="mt-1 text-[10.5px] leading-snug text-ink/60">1 mark = 1 ledger record</p>

      <div className="mt-auto pt-2.5">
        <div className="rounded-md border border-signal/25 bg-signal/[0.06] px-3 py-2">
          <p className="text-xs font-medium leading-snug text-ink">
            Halcyon refund · {formatCurrency(unresolvedAmount, { cents: true })}
          </p>
          <p className="mt-0.5 text-[11px] leading-snug text-ink/70">
            Expected 19 Dec · no credit in three statements.
          </p>
          <Link
            href="/reconciliation"
            className="mt-1.5 inline-flex items-center gap-1 rounded-sm text-[11px] font-medium text-signal transition-colors hover:text-ink"
          >
            Review the difference
            <ArrowRight className="size-3" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
