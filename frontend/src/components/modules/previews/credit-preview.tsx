'use client'

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { formatCurrency, formatPercent, fromCents, toCents } from '@/lib/finance/format'
import { getCreditSummary } from '@/lib/finance/selectors'
import type { CreditScorePoint } from '@/lib/finance/types'
import { cn } from '@/lib/utils'

function ScoreTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: ReadonlyArray<{ payload?: CreditScorePoint }>
}) {
  const point = payload?.[0]?.payload
  if (!active || !point) return null
  return (
    <div className="rounded-md border border-ink/12 bg-surface px-3 py-2 shadow-[0_12px_30px_-14px_rgba(13,24,34,0.35)]">
      <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink/45">
        Synthetic sample · {point.month} 2026
      </p>
      <p className="tnum mt-1 text-sm font-medium text-ink">{point.score}</p>
    </div>
  )
}

export function CreditPreview() {
  const reducedMotion = usePrefersReducedMotion()
  const summary = getCreditSummary()
  const history = summary.history
  const latest = history[history.length - 1]
  const first = history[0]
  const scoreChange = latest.score - first.score
  const scores = history.map((point) => point.score)
  const domain: [number, number] = [Math.min(...scores) - 8, Math.max(...scores) + 8]

  const stats = [
    {
      label: 'Card balances',
      value: formatCurrency(summary.balance, { cents: true }),
      note: `${summary.cards.length} cards`,
    },
    {
      label: 'Combined utilization',
      value: formatPercent(summary.utilization),
      note: 'Balances ÷ limits',
    },
    {
      label: 'Available credit',
      value: formatCurrency(summary.available, { cents: true }),
      note: `of ${formatCurrency(summary.limit, { cents: true })}`,
    },
    {
      label: 'Minimums due',
      value: formatCurrency(summary.minPayments, { cents: true }),
      note: '4 Jan and 9 Jan',
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-ink/10 bg-ink/10 sm:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-surface px-4 py-3.5">
            <dt className="eyebrow text-ink/40">{stat.label}</dt>
            <dd className="tnum mt-1.5 text-lg font-medium tracking-[-0.02em] text-ink sm:text-xl">
              {stat.value}
            </dd>
            <dd className="mt-0.5 text-[11px] text-ink/45">{stat.note}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]">
        <div>
          <h3 className="text-[15px] font-medium text-ink">Card utilization</h3>
          <ul className="mt-3 space-y-3">
            {summary.cards.map((card) => {
              const limit = card.limit ?? 1
              const utilization = card.balance / limit
              const available = fromCents(toCents(limit) - toCents(card.balance))
              return (
                <li key={card.id} className="rounded-lg border border-ink/10 bg-paper/50 p-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="min-w-0 truncate text-[13px] font-medium text-ink">
                      {card.name} <span className="font-normal text-ink/40">·· {card.mask}</span>
                    </p>
                    <p className="tnum shrink-0 text-[13px] font-medium text-ink">
                      {formatCurrency(card.balance, { cents: true })}
                    </p>
                  </div>
                  <div className="mt-3 flex h-1.5 w-full overflow-hidden rounded-full bg-ink/10" aria-hidden="true">
                    <span
                      className={cn('h-full rounded-full', utilization >= 0.3 ? 'bg-signal' : 'bg-cobalt')}
                      style={{ width: `${Math.min(utilization * 100, 100)}%` }}
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-ink/50">
                    <span className="tnum">
                      {formatPercent(utilization)} used · {formatCurrency(available, { cents: true })}{' '}
                      available
                    </span>
                    <span className="tnum">
                      Due {card.dueLabel} · min {formatCurrency(card.minPayment ?? 0, { cents: true })} ·{' '}
                      {card.apr}% APR
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="rounded-lg border border-ink/10 bg-paper/50 p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="eyebrow text-ink/40">Credit score · synthetic sample</p>
              <p className="tnum mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-medium tracking-[-0.03em] text-ink">{latest.score}</span>
                <span className="text-[11px] text-ink/45">
                  {scoreChange >= 0 ? '+' : '\u2212'}
                  {Math.abs(scoreChange)} since {first.month}
                </span>
              </p>
            </div>
          </div>
          <div className="mt-3 h-[150px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                <defs>
                  <linearGradient id="afip-score-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--cobalt)" stopOpacity={0.16} />
                    <stop offset="100%" stopColor="var(--cobalt)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="rgba(18,19,21,0.07)" />
                <XAxis
                  dataKey="month"
                  interval="preserveStartEnd"
                  padding={{ left: 6, right: 6 }}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: 'rgba(18,19,21,0.58)', fontSize: 10 }}
                  tickMargin={8}
                />
                <YAxis hide domain={domain} />
                <Tooltip content={<ScoreTooltip />} cursor={{ stroke: 'rgba(18,19,21,0.25)', strokeDasharray: '3 3' }} />
                <Area
                  type="monotone"
                  dataKey="score"
                  name="Score"
                  stroke="var(--cobalt)"
                  strokeWidth={2}
                  fill="url(#afip-score-fill)"
                  dot={{ r: 2.5, fill: 'var(--cobalt)', strokeWidth: 0 }}
                  activeDot={{ r: 4, fill: 'var(--cobalt)', stroke: 'var(--surface)', strokeWidth: 2 }}
                  isAnimationActive={!reducedMotion}
                  animationDuration={600}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-ink/45">
            Sample entries typed in by the user. Not bureau-verified, and AFIP does not contact credit
            bureaus or predict scores.
          </p>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-md border border-ink/10 bg-paper/50 px-4 py-3">
        <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-cobalt" />
        <p className="text-xs leading-relaxed text-ink/65">
          <span className="font-medium text-ink">Both cards sit below 30% utilization</span> — a threshold
          commonly cited by lenders — at {formatPercent(summary.utilization)} combined. This observation
          comes from your card balances only.
        </p>
      </div>

      <p className="border-t border-ink/10 pt-4 text-[11px] leading-relaxed text-ink/45">
        Balances, due dates and limits come from synthetic demo accounts. No credit bureau is contacted and
        no credit score is generated.
      </p>
    </div>
  )
}
