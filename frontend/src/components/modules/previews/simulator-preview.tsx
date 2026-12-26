'use client'

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { formatCurrency } from '@/lib/finance/format'
import { getScenarioPreview } from '@/lib/finance/selectors'

interface ScenarioPoint {
  month: number
  label: string
  baseline: number
  accelerated: number
}

function ScenarioTooltip({
  active,
  payload,
  extra,
}: {
  active?: boolean
  payload?: ReadonlyArray<{ payload?: ScenarioPoint }>
  extra: number
}) {
  const point = payload?.[0]?.payload
  if (!active || !point) return null
  return (
    <div className="rounded-md border border-ink/12 bg-surface px-3 py-2.5 shadow-[0_12px_30px_-14px_rgba(13,24,34,0.35)]">
      <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink/45">
        {point.month === 0 ? 'Today' : `After ${point.month} months`}
      </p>
      <dl className="mt-1.5 space-y-1 text-xs">
        <div className="flex items-center justify-between gap-6">
          <dt className="flex items-center gap-1.5 text-ink/55">
            <span className="size-2 rounded-full bg-ink/35" aria-hidden="true" />
            Baseline
          </dt>
          <dd className="tnum font-medium text-ink">{formatCurrency(point.baseline, { cents: true })}</dd>
        </div>
        <div className="flex items-center justify-between gap-6">
          <dt className="flex items-center gap-1.5 text-ink/55">
            <span className="size-2 rounded-full bg-cobalt" aria-hidden="true" />
            +{formatCurrency(extra)} / mo
          </dt>
          <dd className="tnum font-medium text-cobalt">
            {formatCurrency(point.accelerated, { cents: true })}
          </dd>
        </div>
      </dl>
    </div>
  )
}

export function SimulatorPreview() {
  const reducedMotion = usePrefersReducedMotion()
  const scenario = getScenarioPreview()
  const yMax = Math.ceil((scenario.balance * 1.05) / 500) * 500

  const stats = [
    {
      label: 'Debt-free in',
      value: `${scenario.accelerated.payoffMonth ?? '—'} months`,
      note: `instead of ${scenario.baseline.payoffMonth ?? '—'} months at ${formatCurrency(scenario.basePayment)}`,
    },
    {
      label: 'Time saved',
      value: `${scenario.monthsSaved} months`,
      note: `by adding ${formatCurrency(scenario.extra)} each month`,
    },
    {
      label: 'Interest avoided',
      value: formatCurrency(scenario.interestSaved, { cents: true }),
      note: `of ${formatCurrency(scenario.baseline.totalInterest, { cents: true })} over the loan`,
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow text-ink/40">Fixed scenario</p>
          <h3 className="mt-2 text-lg font-medium tracking-[-0.02em] text-balance text-ink">
            What if you added {formatCurrency(scenario.extra)} to the auto loan each month?
          </h3>
          <p className="mt-1.5 text-xs text-ink/50">
            {scenario.loanName} · {formatCurrency(scenario.balance, { cents: true })} at{' '}
            {scenario.aprPct.toFixed(2)}% APR · payment {formatCurrency(scenario.basePayment, { cents: true })}{' '}
            → {formatCurrency(scenario.acceleratedPayment, { cents: true })}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/12 bg-paper px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-ink/55">
          <span className="size-1.5 rounded-full bg-cobalt" aria-hidden="true" />
          One scenario · no inputs
        </span>
      </div>

      <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-md border border-ink/10 bg-ink/10 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-surface px-4 py-3.5">
            <dt className="eyebrow text-ink/40">{stat.label}</dt>
            <dd className="tnum mt-1.5 text-2xl font-medium tracking-[-0.03em] text-ink">{stat.value}</dd>
            <dd className="mt-0.5 text-[11px] leading-snug text-ink/45">{stat.note}</dd>
          </div>
        ))}
      </dl>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-[13px] font-medium text-ink">Projected loan balance</h4>
          <div className="flex items-center gap-4 text-[11px] text-ink/60">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0 w-4 border-t border-dashed border-ink/45" aria-hidden="true" />
              Baseline {formatCurrency(scenario.basePayment)} / mo
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 rounded-full bg-cobalt" aria-hidden="true" />+
              {formatCurrency(scenario.extra)} / mo
            </span>
          </div>
        </div>

        <div className="mt-3 h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={scenario.chart} margin={{ top: 10, right: 6, left: 6, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="rgba(18,19,21,0.08)" />
              <XAxis
                type="number"
                dataKey="month"
                domain={[0, 24]}
                ticks={[0, 6, 12, 18, 24]}
                tickFormatter={(value: number) => (value === 0 ? 'Now' : `${value}m`)}
                padding={{ left: 14, right: 10 }}
                tickLine={false}
                axisLine={false}
                tick={{ fill: 'rgba(18,19,21,0.58)', fontSize: 11 }}
                tickMargin={10}
              />
              <YAxis hide domain={[0, yMax]} />
              <Tooltip content={<ScenarioTooltip extra={scenario.extra} />} />
              <Line
                type="monotone"
                dataKey="baseline"
                name="Baseline"
                stroke="rgba(18,19,21,0.38)"
                strokeWidth={1.75}
                strokeDasharray="4 4"
                dot={false}
                activeDot={{ r: 3.5, fill: 'var(--ink)', stroke: 'var(--surface)', strokeWidth: 2 }}
                isAnimationActive={!reducedMotion}
                animationDuration={650}
              />
              <Line
                type="monotone"
                dataKey="accelerated"
                name="Accelerated"
                stroke="var(--cobalt)"
                strokeWidth={2.25}
                dot={false}
                activeDot={{ r: 4, fill: 'var(--cobalt)', stroke: 'var(--surface)', strokeWidth: 2 }}
                isAnimationActive={!reducedMotion}
                animationDuration={650}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <p className="border-t border-ink/10 pt-4 text-[11px] leading-relaxed text-ink/45">
        Illustrative amortisation at {scenario.aprPct.toFixed(1)}% APR with fixed monthly payments; excludes
        fees, rate changes and other debts. Not financial advice, and no live scenario inputs are wired in
        this prototype.
      </p>
    </div>
  )
}
