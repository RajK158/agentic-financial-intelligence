export function dollarsToCents(dollars) {
  if (!Number.isFinite(dollars)) return null
  const cents = Math.round(dollars * 100)
  return Number.isSafeInteger(cents) ? cents : null
}

export function parseNonNegativeMoney(value) {
  if (value.trim() === '') return null
  const dollars = Number(value)
  if (!Number.isFinite(dollars) || dollars < 0) return null
  return dollarsToCents(dollars)
}

export function formatCents(cents) {
  if (!Number.isSafeInteger(cents)) return '—'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100)
}

export function calculateCreditUtilization(balanceCents, limitCents) {
  if (!Number.isSafeInteger(balanceCents) || balanceCents < 0) return null
  if (!Number.isSafeInteger(limitCents) || limitCents <= 0) return null
  const utilization = (balanceCents / limitCents) * 100
  return Number.isFinite(utilization) ? utilization : null
}

export function projectCashFlow(incomeCents, expensesCents, months, startingBalanceCents) {
  if (!Number.isSafeInteger(incomeCents) || incomeCents < 0) return null
  if (!Number.isSafeInteger(expensesCents) || expensesCents < 0) return null
  if (!Number.isInteger(months) || months < 0) return null
  if (!Number.isSafeInteger(startingBalanceCents)) return null
  const endingBalance = startingBalanceCents + (incomeCents - expensesCents) * months
  return Number.isSafeInteger(endingBalance) ? endingBalance : null
}

export function calculateCashback(eligibleSpendCents, ratePercent) {
  if (!Number.isSafeInteger(eligibleSpendCents) || eligibleSpendCents < 0) return null
  if (!Number.isFinite(ratePercent) || ratePercent < 0 || ratePercent > 100) return null
  const cashbackCents = Math.round((eligibleSpendCents * ratePercent) / 100)
  return Number.isSafeInteger(cashbackCents) ? cashbackCents : null
}

export function summarizeAccounts(accounts) {
  let assetsCents = 0
  let liabilitiesCents = 0
  for (const account of accounts) {
    if (!Number.isSafeInteger(account.balanceCents) || account.balanceCents < 0) return null
    if (account.kind === 'asset') assetsCents += account.balanceCents
    else liabilitiesCents += account.balanceCents
  }
  if (!Number.isSafeInteger(assetsCents) || !Number.isSafeInteger(liabilitiesCents)) return null
  return { assetsCents, liabilitiesCents, netPositionCents: assetsCents - liabilitiesCents }
}

export function deriveBalanceHistory(currentBalanceCents, monthlyChangesCents) {
  if (!Number.isSafeInteger(currentBalanceCents)) return null
  if (monthlyChangesCents.some((change) => !Number.isSafeInteger(change))) return null
  const history = new Array(monthlyChangesCents.length + 1)
  history[history.length - 1] = currentBalanceCents
  for (let index = monthlyChangesCents.length - 1; index >= 0; index -= 1) {
    history[index] = history[index + 1] - monthlyChangesCents[index]
  }
  return history.every(Number.isSafeInteger) ? history : null
}
