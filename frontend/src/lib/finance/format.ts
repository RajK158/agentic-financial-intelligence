const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const wholeFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const centsFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatCurrency(value: number, options: { cents?: boolean; showPlus?: boolean } = {}) {
  const { cents = false, showPlus = false } = options
  const absolute = Math.abs(value)
  const formatted = cents ? centsFormatter.format(absolute) : wholeFormatter.format(absolute)
  if (value < 0) return `\u2212${formatted}`
  if (showPlus && value > 0) return `+${formatted}`
  return formatted
}

export function formatSignedCurrency(value: number, options: { cents?: boolean } = {}) {
  return formatCurrency(value, { ...options, showPlus: true })
}

export function formatCompactCurrency(value: number) {
  const absolute = Math.abs(value)
  const sign = value < 0 ? '\u2212' : ''
  if (absolute >= 1_000_000) return `${sign}$${(absolute / 1_000_000).toFixed(2)}M`
  if (absolute >= 1_000) return `${sign}$${(absolute / 1_000).toFixed(1)}k`
  return `${sign}$${Math.round(absolute)}`
}

export interface CurrencyParts {
  negative: boolean
  whole: string
  cents: string
}

export function formatCurrencyParts(value: number): CurrencyParts {
  const absolute = Math.abs(value)
  const [whole, cents] = centsFormatter.format(absolute).split('.')
  return {
    negative: value < 0,
    whole,
    cents: cents ?? '00',
  }
}

export function formatPercent(ratio: number, digits = 1, options: { signed?: boolean } = {}) {
  const { signed = false } = options
  const percent = Math.abs(ratio) * 100
  const sign = ratio < 0 ? '\u2212' : signed && ratio > 0 ? '+' : ''
  return `${sign}${percent.toFixed(digits)}%`
}

export function formatDayMonth(iso: string) {
  const [, month, day] = iso.split('-')
  return `${Number(day)} ${MONTHS[Number(month) - 1]}`
}

export function formatMonthNumber(monthIndex: number) {
  return MONTHS[monthIndex] ?? ''
}

export function toCents(value: number) {
  if (!Number.isFinite(value)) throw new RangeError('Money values must be finite.')
  return Math.round(value * 100)
}

export function fromCents(cents: number) {
  if (!Number.isSafeInteger(cents)) throw new RangeError('Money values must fit in safe integer cents.')
  return cents / 100
}

export function sumMoney<T>(items: T[], pick: (item: T) => number) {
  return fromCents(items.reduce((total, item) => total + toCents(pick(item)), 0))
}

export function round2(value: number) {
  return fromCents(toCents(value))
}
