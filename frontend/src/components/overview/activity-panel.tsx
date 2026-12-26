'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getAccount, transactions } from '@/lib/finance/demo-data'
import { formatCurrency, formatDayMonth, formatSignedCurrency } from '@/lib/finance/format'
import { cn } from '@/lib/utils'

const RECENT_COUNT = 4

export function ActivityPanel({ className }: { className?: string }) {
  const recent = transactions.slice(0, RECENT_COUNT)

  return (
    <section
      aria-labelledby="activity-heading"
      className={cn(
        'flex flex-col rounded-xl border border-ink/12 bg-surface p-4 sm:p-5',
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow text-ink/65">Recent activity</p>
          <h2 id="activity-heading" className="mt-1.5 text-[15px] font-medium text-ink">
            Latest movements
          </h2>
        </div>
        <Link
          href="/accounts"
          className="inline-flex items-center gap-1.5 rounded-sm text-xs font-medium text-ink transition-colors hover:text-cobalt"
        >
          All transactions
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <ul className="-mx-2 mt-2 flex-1 divide-y divide-ink/8">
        {recent.map((transaction) => {
          const account = getAccount(transaction.accountId)
          const inflow = transaction.amount > 0
          const pending = transaction.status === 'pending'
          return (
            <li
              key={transaction.id}
              className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-start gap-2.5 px-2 py-2"
            >
              <time
                dateTime={transaction.date}
                className="tnum pt-0.5 text-[11px] font-medium uppercase tracking-[0.04em] text-ink/65"
              >
                {formatDayMonth(transaction.date)}
              </time>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-[13px] font-medium text-ink">{transaction.merchant}</span>
                  {transaction.flag === 'review' ? (
                    <span className="rounded-full bg-signal/10 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em] text-signal">
                      Review
                    </span>
                  ) : null}
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-ink/65">
                  {transaction.category} · {account?.name ?? 'Account'}
                </p>
                {transaction.flag === 'review' && transaction.note ? (
                  <p className="mt-0.5 flex items-start gap-1.5 text-[11px] leading-snug text-ink/70">
                    <span aria-hidden="true" className="mt-px text-ink/40">
                      ↳
                    </span>
                    <span>{transaction.note}</span>
                  </p>
                ) : null}
              </div>
              <div className="text-right">
                <span
                  className={cn(
                    'tnum block whitespace-nowrap pt-0.5 text-[13px] font-medium',
                    inflow ? 'text-cobalt' : 'text-ink',
                  )}
                >
                  {inflow
                    ? formatSignedCurrency(transaction.amount, { cents: true })
                    : formatCurrency(transaction.amount, { cents: true })}
                </span>
                <span
                  className={cn(
                    'mt-0.5 inline-flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.08em]',
                    pending ? 'text-signal' : 'text-ink/65',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'size-1.5 rounded-full',
                      pending ? 'border border-signal' : 'bg-ink/35',
                    )}
                  />
                  {pending ? 'Pending' : 'Posted'}
                </span>
              </div>
            </li>
          )
        })}
      </ul>

      <p className="mt-2 border-t border-ink/10 pt-2.5 text-[11px] leading-relaxed text-ink/65">
        {recent.length} of {transactions.length} movements · synthetic ledger · to 24 Dec
      </p>
    </section>
  )
}
