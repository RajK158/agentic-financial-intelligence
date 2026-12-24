export type AccountBalance = {
  kind: 'asset' | 'liability'
  balanceCents: number
}

export type AccountSummary = {
  assetsCents: number
  liabilitiesCents: number
  netPositionCents: number
}

export function dollarsToCents(dollars: number): number | null
export function parseNonNegativeMoney(value: string): number | null
export function formatCents(cents: number): string
export function calculateCreditUtilization(balanceCents: number, limitCents: number): number | null
export function projectCashFlow(incomeCents: number, expensesCents: number, months: number, startingBalanceCents: number): number | null
export function calculateCashback(eligibleSpendCents: number, ratePercent: number): number | null
export function summarizeAccounts(accounts: AccountBalance[]): AccountSummary | null
export function deriveBalanceHistory(currentBalanceCents: number, monthlyChangesCents: number[]): number[] | null
