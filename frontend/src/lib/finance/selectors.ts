import {
  accountGroups,
  accounts,
  anomalies,
  averageMonthlyExpenses,
  cases,
  creditCards,
  creditScoreHistory,
  creditTotals,
  getAccount,
  monthly,
  netWorthTotal,
  openingNetWorth,
  reconciliation,
  spendingMix,
} from './demo-data'
import { formatCurrency, formatPercent, fromCents, sumMoney, toCents } from './format'
import type {
  Account,
  Anomaly,
  InvestigationCase,
  MonthlyPoint,
  Observation,
  PeriodKey,
  SpendingCategory,
} from './types'

export const PERIOD_OPTIONS: { key: PeriodKey; label: string; months: number }[] = [
  { key: '1M', label: '1M', months: 1 },
  { key: '3M', label: '3M', months: 3 },
  { key: '6M', label: '6M', months: 6 },
  { key: '12M', label: '12M', months: 12 },
]

export const DEFAULT_PERIOD: PeriodKey = '12M'

const openingLabel = '31 Dec 2025'

/** Month-end value dates for monthly[0..11], used as the comparison baseline for each period. */
const monthEndLabels = [
  '31 Jan 2026',
  '28 Feb 2026',
  '31 Mar 2026',
  '30 Apr 2026',
  '31 May 2026',
  '30 Jun 2026',
  '31 Jul 2026',
  '31 Aug 2026',
  '30 Sep 2026',
  '31 Oct 2026',
  '30 Nov 2026',
  '24 Dec 2026',
]

export interface PeriodWindow {
  period: PeriodKey
  months: MonthlyPoint[]
  baseline: number
  netWorthChange: number
  netWorthChangePct: number
  income: number
  expenses: number
  saved: number
  savingsRate: number
  rangeLabel: string
  deltaCaption: string
}

export function getPeriodWindow(period: PeriodKey): PeriodWindow {
  const option = PERIOD_OPTIONS.find((entry) => entry.key === period) ?? PERIOD_OPTIONS[PERIOD_OPTIONS.length - 1]
  const count = option.months
  const startIndex = monthly.length - count
  const slice = monthly.slice(startIndex)
  const last = slice[slice.length - 1]
  const baselineIndex = startIndex - 1
  const baseline = baselineIndex < 0 ? openingNetWorth : monthly[baselineIndex].netWorth
  const netWorthChange = fromCents(toCents(last.netWorth) - toCents(baseline))
  const income = sumMoney(slice, (month) => month.income)
  const expenses = sumMoney(slice, (month) => month.expenses)
  const saved = fromCents(toCents(income) - toCents(expenses))
  const rangeLabel =
    count === 1 ? slice[0].long : `${slice[0].short} – ${last.short} ${slice[0].long.slice(-4)}`

  return {
    period,
    months: slice,
    baseline,
    netWorthChange,
    netWorthChangePct: baseline !== 0 ? netWorthChange / baseline : 0,
    income,
    expenses,
    saved,
    savingsRate: income > 0 ? saved / income : 0,
    rangeLabel,
    deltaCaption: `since ${baselineIndex < 0 ? openingLabel : monthEndLabels[baselineIndex]}`,
  }
}

export interface SpendingRow extends SpendingCategory {
  amount: number
}

export function getSpendingBreakdown(period: PeriodKey): SpendingRow[] {
  const { expenses } = getPeriodWindow(period)
  const totalCents = toCents(expenses)
  let allocatedCents = 0
  return spendingMix.map((category, index) => {
    const amountCents = index === spendingMix.length - 1
      ? totalCents - allocatedCents
      : Math.round(totalCents * category.share)
    allocatedCents += amountCents
    return { ...category, amount: fromCents(amountCents) }
  })
}

export interface AccountGroupSummary {
  key: string
  label: string
  side: 'asset' | 'liability'
  total: number
  count: number
  items: Account[]
}

export function getAccountGroups(): AccountGroupSummary[] {
  return accountGroups.map((group) => {
    const items = group.accountIds
      .map((id) => getAccount(id))
      .filter((account): account is Account => Boolean(account))
    return {
      key: group.key,
      label: group.label,
      side: items[0]?.side ?? 'asset',
      total: sumMoney(items, (account) => account.balance),
      count: items.length,
      items,
    }
  })
}

export interface AttentionItem extends Anomaly {
  href: string
}

export function getAttentionItems(): AttentionItem[] {
  return anomalies.map((anomaly) => ({
    ...anomaly,
    href: anomaly.destination === 'reconciliation' ? '/reconciliation' : '/anomalies',
  }))
}

export interface SignalBrief {
  anomaly: Anomaly
  investigation?: InvestigationCase
  href: string
  linkLabel: string
}

export function getSignalBrief(anomalyId: string): SignalBrief {
  const anomaly = anomalies.find((item) => item.id === anomalyId) ?? anomalies[0]
  const investigation = anomaly.caseId
    ? cases.find((item) => item.id === anomaly.caseId)
    : undefined
  return {
    anomaly,
    investigation,
    href: anomaly.destination === 'reconciliation' ? '/reconciliation' : '/anomalies',
    linkLabel: anomaly.destination === 'reconciliation' ? 'Open reconciliation' : 'Open anomaly register',
  }
}

export function getObservations(): Observation[] {
  const december = monthly[monthly.length - 1]
  const decemberSavingsRate = december.income > 0 ? december.saved / december.income : 0
  const totalSaved = sumMoney(monthly, (month) => month.saved)
  const totalIncome = sumMoney(monthly, (month) => month.income)
  const yearSavingsRate = totalIncome > 0 ? totalSaved / totalIncome : 0
  const marketDrift = fromCents(toCents(netWorthTotal) - toCents(openingNetWorth) - toCents(totalSaved))
  const fundedAccounts = accounts.length
  const utilization = creditTotals.balance / creditTotals.limit

  return [
    {
      kicker: 'Savings',
      text: `December's savings rate reached ${formatPercent(decemberSavingsRate)} — above your ${formatPercent(yearSavingsRate)} rate for the full year.`,
      basis: `Income ${formatCurrency(december.income, { cents: true })} less expenses ${formatCurrency(december.expenses, { cents: true })}.`,
    },
    {
      kicker: 'Net worth',
      text: `Net worth rose ${formatCurrency(fromCents(toCents(netWorthTotal) - toCents(openingNetWorth)))} this year: ${formatCurrency(totalSaved)} from saved income and ${formatCurrency(marketDrift)} from market drift.`,
      basis: `Monthly roll-forward across ${fundedAccounts} synthetic accounts.`,
    },
    {
      kicker: 'Credit',
      text: `Combined card utilization is ${formatPercent(utilization)} — ${formatCurrency(creditTotals.balance, { cents: true })} against ${formatCurrency(creditTotals.limit, { cents: true })} in total limits.`,
      basis: 'Two card balances measured against their stated limits.',
    },
    {
      kicker: 'Spending',
      text: 'Dining is running 1.8× your 90-day baseline over the past four weeks.',
      basis: '28-day average compared with the trailing 90 days.',
    },
  ]
}

export function getMonthlyAverages() {
  return {
    averageMonthlyExpenses,
    averageMonthlyIncome: fromCents(Math.round(toCents(sumMoney(monthly, (month) => month.income)) / monthly.length)),
    averageMonthlySaved: fromCents(Math.round(toCents(sumMoney(monthly, (month) => month.saved)) / monthly.length)),
  }
}

export interface LoanProjection {
  series: { month: number; balance: number }[]
  totalInterest: number
  payoffMonth: number | null
}

export function projectLoan(balance: number, aprPct: number, payment: number, maxMonths = 60): LoanProjection {
  const monthlyRate = aprPct / 100 / 12
  let currentCents = toCents(balance)
  let totalInterestCents = 0
  let payoffMonth: number | null = null
  const paymentCents = toCents(payment)
  const series: { month: number; balance: number }[] = [{ month: 0, balance: fromCents(currentCents) }]

  for (let month = 1; month <= maxMonths; month += 1) {
    if (currentCents <= 0) {
      series.push({ month, balance: 0 })
      continue
    }
    const interestCents = Math.round(currentCents * monthlyRate)
    const principalCents = Math.min(Math.max(paymentCents - interestCents, 0), currentCents)
    currentCents = Math.max(0, currentCents - principalCents)
    totalInterestCents += interestCents
    if (currentCents === 0 && payoffMonth === null) {
      payoffMonth = month
    }
    series.push({ month, balance: fromCents(currentCents) })
  }

  return { series, totalInterest: fromCents(totalInterestCents), payoffMonth }
}

export function getScenarioPreview() {
  const loan = accounts.find((account) => account.id === 'auto') ?? accounts[accounts.length - 1]
  const aprPct = loan.apr ?? 6.4
  const basePayment = loan.minPayment ?? 412
  const extra = 200
  const baseline = projectLoan(loan.balance, aprPct, basePayment)
  const accelerated = projectLoan(loan.balance, aprPct, basePayment + extra)
  const horizon = 24

  const chart = Array.from({ length: horizon + 1 }, (_, month) => ({
    month,
    label: month === 0 ? 'Now' : `${month}m`,
    baseline: baseline.series[month]?.balance ?? 0,
    accelerated: accelerated.series[month]?.balance ?? 0,
  }))

  return {
    loanName: loan.name,
    balance: loan.balance,
    aprPct,
    basePayment,
    extra,
    acceleratedPayment: basePayment + extra,
    baseline,
    accelerated,
    chart,
    horizon,
    monthsSaved: (baseline.payoffMonth ?? 0) - (accelerated.payoffMonth ?? 0),
    interestSaved: fromCents(toCents(baseline.totalInterest) - toCents(accelerated.totalInterest)),
  }
}

export function getCreditSummary() {
  return {
    cards: creditCards,
    balance: creditTotals.balance,
    limit: creditTotals.limit,
    utilization: creditTotals.balance / creditTotals.limit,
    available: fromCents(toCents(creditTotals.limit) - toCents(creditTotals.balance)),
    minPayments: creditTotals.minPayments,
    history: creditScoreHistory,
  }
}

export function getReconciliationSummary() {
  return reconciliation
}
