import { formatCurrency, formatPercent } from '@/lib/finance/format'
import { getReconciliationSummary } from '@/lib/finance/selectors'
import type { LedgerEntry } from '@/lib/finance/types'
import { cn } from '@/lib/utils'

const statusStyle: Record<LedgerEntry['status'], { label: string; className: string }> = {
  matched: { label: 'Matched', className: 'border-cobalt/25 bg-cobalt/10 text-cobalt' },
  timing: { label: 'Timing', className: 'border-ink/15 bg-paper text-ink/60' },
  unresolved: { label: 'Unresolved', className: 'border-signal/25 bg-signal/10 text-signal' },
}

export function ReconciliationPreview() {
  const summary = getReconciliationSummary()

  const stats = [
    { label: 'Records checked', value: String(summary.records), note: 'This period' },
    { label: 'Matched', value: String(summary.matched), note: formatPercent(summary.matchRate) + ' of records' },
    { label: 'Timing differences', value: String(summary.timing), note: 'Same amount, later date' },
    {
      label: 'Unresolved',
      value: String(summary.unresolved),
      note: formatCurrency(summary.unresolvedAmount, { cents: true }) + ' missing refund',
      tone: 'signal' as const,
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-ink/10 bg-ink/10 sm:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-surface px-4 py-3.5">
            <dt className="eyebrow text-ink/40">{stat.label}</dt>
            <dd
              className={cn(
                'tnum mt-1.5 text-2xl font-medium tracking-[-0.03em]',
                stat.tone === 'signal' ? 'text-signal' : 'text-ink',
              )}
            >
              {stat.value}
            </dd>
            <dd className="mt-0.5 text-[11px] text-ink/45">{stat.note}</dd>
          </div>
        ))}
      </dl>

      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-[15px] font-medium text-ink">Sample ledger matches</h3>
          <p className="text-[11px] text-ink/45">Showing 5 of {summary.records} entries</p>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[34rem] border-collapse text-left">
            <caption className="sr-only">
              Sample reconciliation entries with expected amount, actual amount and status
            </caption>
            <thead>
              <tr className="border-b border-ink/12 text-[10px] uppercase tracking-[0.12em] text-ink/40">
                <th scope="col" className="py-2 pr-3 font-medium">
                  Record
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-medium">
                  Expected
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-medium">
                  Actual
                </th>
                <th scope="col" className="py-2 text-right font-medium">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/8">
              {summary.entries.map((entry) => {
                const chip = statusStyle[entry.status]
                return (
                  <tr key={entry.ref}>
                    <th scope="row" className="py-3 pr-3 align-top font-normal">
                      <span className="block text-[13px] font-medium text-ink">{entry.record}</span>
                      <span className="mt-0.5 block text-[11px] leading-snug text-ink/45">
                        {entry.ref}
                        {entry.note ? ` · ${entry.note}` : ''}
                      </span>
                    </th>
                    <td className="tnum whitespace-nowrap py-3 pr-3 text-right align-top text-[13px] text-ink/70">
                      {formatCurrency(entry.expected, { cents: true })}
                    </td>
                    <td
                      className={cn(
                        'tnum whitespace-nowrap py-3 pr-3 text-right align-top text-[13px]',
                        entry.status === 'unresolved' ? 'font-medium text-signal' : 'text-ink/70',
                      )}
                    >
                      {entry.status === 'unresolved'
                        ? 'Not posted'
                        : formatCurrency(entry.actual, { cents: true })}
                    </td>
                    <td className="py-3 text-right align-top">
                      <span
                        className={cn(
                          'inline-flex whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em]',
                          chip.className,
                        )}
                      >
                        {chip.label}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-md border border-signal/20 bg-signal/[0.05] px-4 py-3">
        <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-signal" />
        <p className="text-xs leading-relaxed text-ink/65">
          <span className="font-medium text-ink">1 unresolved difference · $120.00.</span> A Halcyon Rewards
          refund expected on 19 Dec has no matching credit in three statements. This is the only entry keeping
          the ledger from a full match.
        </p>
      </div>

      <p className="border-t border-ink/10 pt-4 text-[11px] leading-relaxed text-ink/45">
        Sample entries from synthetic records. Matching and classification logic is illustrated, not
        executed in this prototype.
      </p>
    </div>
  )
}
