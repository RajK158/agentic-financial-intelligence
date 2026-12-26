export type WorkspaceMode = 'demo' | 'personal'

export type PeriodKey = '1M' | '3M' | '6M' | '12M'

export type AccountSide = 'asset' | 'liability'

export type AccountKind = 'checking' | 'savings' | 'investment' | 'credit' | 'loan'

export type Severity = 'high' | 'medium' | 'low'

export type SpendingTone =
  | 'ink'
  | 'cobalt'
  | 'cobalt-70'
  | 'cobalt-45'
  | 'ink-60'
  | 'ink-45'
  | 'ink-30'
  | 'ink-20'

export interface Account {
  id: string
  name: string
  institution: string
  monogram: string
  mask: string
  kind: AccountKind
  side: AccountSide
  /** Assets: current balance. Liabilities: amount owed. */
  balance: number
  limit?: number
  syncLabel: string
  detail: string
  apr?: number
  dueLabel?: string
  minPayment?: number
}

export interface Transaction {
  id: string
  date: string
  merchant: string
  category: string
  accountId: string
  /** Negative values are outflows. */
  amount: number
  status: 'posted' | 'pending'
  flag?: 'review'
  note?: string
}

export interface MonthlyPoint {
  key: string
  short: string
  long: string
  income: number
  expenses: number
  saved: number
  netWorth: number
  assets: number
  liabilities: number
  partial?: boolean
}

export interface SpendingCategory {
  name: string
  share: number
  tone: SpendingTone
}

export interface LedgerEntry {
  ref: string
  record: string
  expected: number
  actual: number
  status: 'matched' | 'timing' | 'unresolved'
  note?: string
}

export interface ReconciliationSummary {
  records: number
  matched: number
  timing: number
  unresolved: number
  unresolvedAmount: number
  matchRate: number
  entries: LedgerEntry[]
}

export interface Anomaly {
  id: string
  title: string
  subject: string
  detail: string
  evidence: string
  amountLabel: string
  severity: Severity
  detected: string
  status: string
  destination: 'reconciliation' | 'anomalies'
  /** Links a signal to the investigation case opened for it, when one exists. */
  caseId?: string
  openQuestion?: string
}

export interface CaseStep {
  time: string
  agent: string
  detail: string
  tone: 'cobalt' | 'ink' | 'signal'
}

export interface CaseArithmetic {
  left: { value: number; label: string }
  right: { value: number; label: string }
  result: { value: number; label: string }
}

export interface InvestigationCase {
  id: string
  title: string
  subject: string
  amountLabel: string
  status: 'Active' | 'Needs your input' | 'Resolved'
  opened: string
  steps: CaseStep[]
  finding: string
  openQuestion: string
  evidence: string[]
  arithmetic?: CaseArithmetic
}

export interface Notice {
  id: string
  title: string
  body: string
  source: string
  time: string
  read: boolean
  href: string
}

export interface Bill {
  id: string
  name: string
  due: string
  dueSub: string
  amount: number
  amountNote?: string
  account: string
}

export interface MonitorEvent {
  id: string
  label: string
  time: string
  tone: 'ok' | 'info' | 'signal'
}

export interface Offer {
  id: string
  card: string
  title: string
  detail: string
  estimate: string
  tag: string
}

export interface CreditScorePoint {
  month: string
  score: number
}

export interface Observation {
  kicker: string
  text: string
  basis: string
}
