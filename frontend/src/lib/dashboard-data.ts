import { deriveBalanceHistory, summarizeAccounts } from './financial-calculations.mjs'

export const dashboardAccounts = [
  { name: 'Checking', kind: 'asset' as const, institution: 'Example Bank', lastFour: '2084', balanceCents: 824_018, marker: 'C' },
  { name: 'Savings', kind: 'asset' as const, institution: 'Example Bank', lastFour: '4410', balanceCents: 718_044, marker: 'S' },
  { name: 'Credit card', kind: 'liability' as const, institution: 'Example Card', lastFour: '9032', balanceCents: 300_000, marker: 'V' },
]

export const dashboardSummary = (() => {
  const summary = summarizeAccounts(dashboardAccounts)
  if (!summary) throw new Error('Invalid sample dashboard account balances')
  return summary
})()

export const dashboardBalanceHistory = (() => {
  const history = deriveBalanceHistory(dashboardSummary.netPositionCents, [21_200, 47_300, -15_600])
  if (!history) throw new Error('Invalid sample dashboard history')
  return history
})()

export const dashboardTransactions = [
  { merchant: 'NORTHSTAR AIR', context: 'Travel · Nov 18', amountCents: -28_400, state: 'Matched' as const },
  { merchant: 'CITY MARKET', context: 'Groceries · Nov 17', amountCents: -6_842, state: 'Matched' as const },
  { merchant: 'ACME HEALTH', context: 'Expected refund · Nov 14', amountCents: 18_000, state: 'Review' as const },
]
