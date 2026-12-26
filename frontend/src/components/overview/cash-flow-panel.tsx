'use client'

import {
  Bar,
  BarChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useWorkspace } from '@/components/workspace/workspace-provider'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { formatCurrency, formatPercent, formatSignedCurrency } from '@/lib/finance/format'
import { getPeriodWindow } from '@/lib/finance/selectors'
import type { MonthlyPoint } from '@/lib/finance/types'
import { cn } from '@/lib/utils'

interface CashPoint {
  short: string
  long: string
  income: number
  expenses: number
  outflow: number
  saved: number
  partial?: boolean
}

function CashFlowTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: ReadonlyArray<{ payload?: CashPoint }>
}) {
  const point = payload?.[0]?.payload
  if (!active || !point) return null
  return (
    <div className="rounded-md border border-ink/12 bg-surface px-3 py-2 shadow-[0_12px_30px_-14px_rgba(13,24,34,0.35)]">
      <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-ink/65">
        {point.long}
        {point.partial ? ' · to 24 Dec' : ''}
      </p>
      <dl className="mt-1.5 space-y-1 text-xs">
        <div className="flex items-center justify-between gap-6">
          <dt className="flex items-center gap-1.5 text-ink/65">
            <span className="size-1.5 rounded-sm bg-cobalt" aria-hidden="true" />
            Income
          </dt>
          <dd className="tnum font-medium text-ink">{formatCurrency(point.income, { cents: true })}</dd>
        </div>
        <div className="flex items-center justify-between gap-6">
          <dt className="flex items-center gap-1.5 text-ink/65">
            <span className="size-1.5 rounded-sm bg-ink/30" aria-hidden="true" />
            Spending
          </dt>
          <dd className="tnum font-medium text-ink">
            {formatCurrency(point.expenses, { cents: true })}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-6 border-t border-ink/10 pt-1">
          <dt className="text-ink/65">Net saved</dt>
          <dd className="tnum font-medium text-cobalt">
            {formatSignedCurrency(point.saved, { cents: true })}
          </dd>
        </div>
      </dl>
    </div>
  )
}

export function CashFlowPanel({ className }: { className?: string }) {
  const { period } = useWorkspace()
  const reducedMotion = usePrefersReducedMotion()
  const window = getPeriodWindow(period)

  const data: CashPoint[] = window.months.map((month: MonthlyPoint) => ({
    short: month.short,
    long: month.long,
    income: month.income,
    expenses: month.expenses,
    outflow: -month.expenses,
    saved: month.saved,
    partial: month.partial,
  }))

  const maxIncome = Math.max(...data.map((point) => point.income), 1)
  const maxExpense = Math.max(...data.map((point) => point.expenses), 1)
  const domain: [number, number] = [-maxExpense * 1.18, maxIncome * 1.1]

  return (
    <section
      aria-labelledby="cashflow-heading"
      className={cn(
        'flex flex-col rounded-xl border border-ink/12 bg-surface p-4 sm:p-5',
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow text-ink/65">Cash flow</p>
          <h2 id="cashflow-heading" className="mt-1.5 text-[15px] font-medium text-ink">
            Income against spending
          </h2>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-ink/70">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-sm bg-cobalt" aria-hidden="true" />
            Income
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-sm bg-ink/30" aria-hidden="true" />
            Spending
          </span>
        </div>
      </div>

      <dl className="mt-3 grid grid-cols-3 gap-3 border-y border-ink/10 py-2.5">
        <div>
          <dt className="eyebrow whitespace-nowrap text-[10px] tracking-[0.1em] text-ink/65">
            Income
          </dt>
          <dd className="tnum mt-1 text-[17px] font-medium leading-none tracking-[-0.02em] text-ink">
            {formatCurrency(window.income)}
          </dd>
        </div>
        <div className="border-l border-ink/10 pl-3">
          <dt className="eyebrow whitespace-nowrap text-[10px] tracking-[0.1em] text-ink/65">
            Spending
          </dt>
          <dd className="tnum mt-1 text-[17px] font-medium leading-none tracking-[-0.02em] text-ink">
            {formatCurrency(window.expenses)}
          </dd>
        </div>
        <div className="border-l border-ink/10 pl-3">
          <dt className="eyebrow whitespace-nowrap text-[10px] tracking-[0.1em] text-ink/65">
            Net saved
          </dt>
          <dd className="tnum mt-1 text-[17px] font-medium leading-none tracking-[-0.02em] text-cobalt">
            {formatSignedCurrency(window.saved)}
          </dd>
        </div>
      </dl>

      <div className="mt-2 h-[160px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 6, right: 2, left: 2, bottom: 0 }} barGap={3}>
            <ReferenceLine y={0} stroke="rgba(18,19,21,0.2)" strokeWidth={1} />
            <XAxis
              dataKey="short"
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'rgba(18,19,21,0.62)', fontSize: 10.5 }}
              tickMargin={8}
              minTickGap={8}
              interval="preserveStartEnd"
            />
            <YAxis hide domain={domain} />
            <Tooltip
              cursor={{ fill: 'rgba(18,19,21,0.04)' }}
              content={<CashFlowTooltip />}
            />
            <Bar
              dataKey="income"
              name="Income"
              fill="var(--cobalt)"
              radius={[3, 3, 0, 0]}
              maxBarSize={18}
              isAnimationActive={!reducedMotion}
              animationDuration={600}
            />
            <Bar
              dataKey="outflow"
              name="Spending"
              fill="rgba(18,19,21,0.26)"
              radius={[0, 0, 3, 3]}
              maxBarSize={18}
              isAnimationActive={!reducedMotion}
              animationDuration={600}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-1.5 text-[11px] leading-relaxed text-ink/65">
        {formatPercent(window.savingsRate)} savings rate · December is month-to-date through the 24th.
      </p>

      <div className="sr-only">
        <table>
          <caption>
            Monthly income, spending and net saved for the selected period, synthetic demo data
          </caption>
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col">Income</th>
              <th scope="col">Spending</th>
              <th scope="col">Net saved</th>
            </tr>
          </thead>
          <tbody>
            {window.months.map((month) => (
              <tr key={month.key}>
                <th scope="row">{month.long}</th>
                <td>{formatCurrency(month.income, { cents: true })}</td>
                <td>{formatCurrency(month.expenses, { cents: true })}</td>
                <td>{formatSignedCurrency(month.saved, { cents: true })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
