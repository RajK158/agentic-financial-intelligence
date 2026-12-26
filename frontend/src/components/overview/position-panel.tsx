'use client'

import Link from 'next/link'
import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useWorkspace } from '@/components/workspace/workspace-provider'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { assetsTotal, liabilitiesTotal, monthly, netWorthTotal } from '@/lib/finance/demo-data'
import { formatCurrency, formatCurrencyParts, formatPercent, formatSignedCurrency, fromCents, toCents } from '@/lib/finance/format'
import { getAccountGroups, getPeriodWindow } from '@/lib/finance/selectors'
import type { MonthlyPoint } from '@/lib/finance/types'
import { cn } from '@/lib/utils'

type ChartPoint = MonthlyPoint & { isBaseline?: boolean }

const groupTone: Record<string, string> = {
  cash: 'bg-cobalt/45',
  investments: 'bg-cobalt',
  credit: 'bg-ink/35',
  loan: 'bg-ink/60',
}

function NetWorthTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: ReadonlyArray<{ payload?: ChartPoint }>
}) {
  const point = payload?.[0]?.payload
  if (!active || !point) return null
  return (
    <div className="rounded-md border border-ink/12 bg-surface px-3 py-2 shadow-[0_12px_30px_-14px_rgba(13,24,34,0.35)]">
      <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-ink/65">
        {point.isBaseline ? 'Opening balance' : `${point.long}${point.partial ? ' · to 24 Dec' : ''}`}
      </p>
      <p className="tnum mt-1 text-[13px] font-medium text-ink">
        {formatCurrency(point.netWorth, { cents: true })}
      </p>
      <p className="tnum mt-0.5 text-[11px] text-ink/65">
        {point.isBaseline
          ? 'Start of the selected period'
          : `Saved ${formatSignedCurrency(point.saved)} this month`}
      </p>
    </div>
  )
}

export function PositionPanel({ className }: { className?: string }) {
  const { period } = useWorkspace()
  const reducedMotion = usePrefersReducedMotion()
  const window = getPeriodWindow(period)
  const groups = getAccountGroups()

  const firstMonth = window.months[0]
  const startIndex = monthly.findIndex((month) => month.key === firstMonth.key)
  const baselineMonth = startIndex > 0 ? monthly[startIndex - 1] : null

  const chartData: ChartPoint[] = [
    ...(baselineMonth ? [{ ...baselineMonth, isBaseline: true }] : []),
    ...window.months.map((month) => ({ ...month, isBaseline: false })),
  ]

  const values = chartData.map((point) => point.netWorth)
  const minValue = Math.min(...values)
  const maxValue = Math.max(...values)
  const span = Math.max(maxValue - minValue, 1000)
  const domain: [number, number] = [
    Math.floor((minValue - span * 0.22) / 500) * 500,
    Math.ceil((maxValue + span * 0.14) / 500) * 500,
  ]

  const parts = formatCurrencyParts(netWorthTotal)
  const positive = window.netWorthChange >= 0
  const firstPoint = chartData[0]
  const lastPoint = chartData[chartData.length - 1]

  const grossTotal = fromCents(toCents(assetsTotal) + toCents(liabilitiesTotal))

  return (
    <section
      aria-labelledby="position-heading"
      className={cn(
        'flex flex-col rounded-xl border border-ink/12 bg-surface p-4 sm:p-5',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow text-ink/65">Position · Net worth</p>
          <h2 id="position-heading" className="mt-1.5 text-[15px] font-medium text-ink">
            Where you stand
          </h2>
        </div>
        <span
          className={cn(
            'tnum inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium',
            positive ? 'bg-cobalt/10 text-cobalt' : 'bg-signal/10 text-signal',
          )}
        >
          {positive ? (
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          ) : (
            <ArrowDownRight className="size-3.5" aria-hidden="true" />
          )}
          {formatSignedCurrency(window.netWorthChange)}
          <span className={positive ? 'text-cobalt/75' : 'text-signal/75'}>
            {formatPercent(window.netWorthChangePct, 1, { signed: true })}
          </span>
        </span>
      </div>

      <div className="mt-2.5 flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
        <p className="flex items-baseline text-ink">
          <span className="tnum text-[2.4rem] font-medium leading-none tracking-[-0.045em] sm:text-[2.7rem]">
            {parts.whole}
          </span>
          <span className="tnum ml-0.5 text-lg font-medium text-ink/60">.{parts.cents}</span>
        </p>
        <p className="pb-1 text-[11px] leading-snug text-ink/65">
          {window.deltaCaption} · {window.rangeLabel}
        </p>
      </div>

      <div className="mt-2 h-[96px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 6, right: 4, left: 4, bottom: 0 }}>
            <defs>
              <linearGradient id="afip-position-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--cobalt)" stopOpacity={0.16} />
                <stop offset="100%" stopColor="var(--cobalt)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="rgba(18,19,21,0.07)" />
            <XAxis
              dataKey="short"
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'rgba(18,19,21,0.62)', fontSize: 10.5 }}
              tickMargin={6}
              minTickGap={18}
              interval="preserveStartEnd"
            />
            <YAxis hide domain={domain} />
            <Tooltip
              cursor={{ stroke: 'rgba(18,19,21,0.28)', strokeWidth: 1, strokeDasharray: '3 3' }}
              content={<NetWorthTooltip />}
            />
            <Area
              type="monotone"
              dataKey="netWorth"
              name="Net worth"
              stroke="var(--cobalt)"
              strokeWidth={2}
              fill="url(#afip-position-fill)"
              dot={false}
              activeDot={{ r: 3.5, fill: 'var(--cobalt)', stroke: 'var(--surface)', strokeWidth: 2 }}
              isAnimationActive={!reducedMotion}
              animationDuration={650}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2.5 border-t border-ink/10 pt-2.5">
        <p className="eyebrow text-ink/65">Where it sits</p>
        <p className="sr-only">
          Assets {formatCurrency(assetsTotal, { cents: true })} and liabilities{' '}
          {formatCurrency(liabilitiesTotal, { cents: true })}.
        </p>
        <div
          aria-hidden="true"
          className="mt-2 flex h-2 w-full gap-px overflow-hidden rounded-full bg-ink/10"
        >
          {groups.map((group) => (
            <span
              key={group.key}
              className={cn('h-full', groupTone[group.key])}
              style={{ width: `${(Math.abs(group.total) / grossTotal) * 100}%` }}
            />
          ))}
        </div>
        <dl className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5">
          {groups.map((group) => (
            <div key={group.key} className="min-w-0">
              <dt className="flex items-center gap-1.5 text-[11px] text-ink/65">
                <span
                  aria-hidden="true"
                  className={cn('size-2 shrink-0 rounded-sm', groupTone[group.key])}
                />
                <span className="truncate">{group.label}</span>
                <span className="tnum text-[10px] text-ink/60">{group.count}</span>
              </dt>
              <dd
                className={cn(
                  'tnum mt-0.5 text-[13px] font-medium',
                  group.side === 'liability' ? 'text-ink/75' : 'text-ink',
                )}
              >
                {formatCurrency(group.side === 'liability' ? -group.total : group.total, {
                  cents: true,
                })}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-ink/10 pt-2.5">
        <p className="text-[11px] text-ink/65">7 accounts · synthetic</p>
        <Link
          href="/accounts"
          className="inline-flex items-center gap-1.5 rounded-sm text-xs font-medium text-ink transition-colors hover:text-cobalt"
        >
          View accounts
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <p className="sr-only">
        Net worth moved from {formatCurrency(firstPoint.netWorth, { cents: true })} in {firstPoint.long} to{' '}
        {formatCurrency(lastPoint.netWorth, { cents: true })} in {lastPoint.long}, a change of{' '}
        {formatSignedCurrency(window.netWorthChange, { cents: true })}.
      </p>
      <div className="sr-only">
        <table>
          <caption>Net worth by month for the selected period, synthetic demo data</caption>
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col">Net worth</th>
              <th scope="col">Net saved</th>
            </tr>
          </thead>
          <tbody>
            {chartData.map((point) => (
              <tr key={point.key}>
                <th scope="row">{point.isBaseline ? `${point.long} (opening)` : point.long}</th>
                <td>{formatCurrency(point.netWorth, { cents: true })}</td>
                <td>{point.isBaseline ? '—' : formatSignedCurrency(point.saved, { cents: true })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
