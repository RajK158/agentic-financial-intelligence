import { formatCurrency, fromCents, sumMoney, toCents } from './format'
import type {
  Account,
  Anomaly,
  Bill,
  CreditScorePoint,
  InvestigationCase,
  LedgerEntry,
  MonitorEvent,
  MonthlyPoint,
  Notice,
  Offer,
  ReconciliationSummary,
  SpendingCategory,
  Transaction,
} from './types'

export const asOf = '24 December 2026'
export const asOfShort = '24 Dec 2026'

/* ------------------------------------------------------------------ */
/* Accounts                                                            */
/* ------------------------------------------------------------------ */

export const accounts: Account[] = [
  {
    id: 'chk',
    name: 'Meridian Checking',
    institution: 'Meridian Bank',
    monogram: 'MB',
    mask: '0042',
    kind: 'checking',
    side: 'asset',
    balance: 8412.65,
    syncLabel: 'Synced 12 min ago',
    detail: 'Primary account · direct deposit',
  },
  {
    id: 'sav',
    name: 'Meridian Savings',
    institution: 'Meridian Bank',
    monogram: 'MB',
    mask: '7719',
    kind: 'savings',
    side: 'asset',
    balance: 34250.0,
    syncLabel: 'Synced 12 min ago',
    detail: 'High-yield reserve · 3.80% APY',
  },
  {
    id: 'brk',
    name: 'Northwind Brokerage',
    institution: 'Northwind',
    monogram: 'NW',
    mask: '3308',
    kind: 'investment',
    side: 'asset',
    balance: 147382.4,
    syncLabel: 'Synced 2 hr ago',
    detail: 'Index funds · 6 holdings',
  },
  {
    id: 'ira',
    name: 'Orchard Retirement',
    institution: 'Orchard',
    monogram: 'OR',
    mask: '2204',
    kind: 'investment',
    side: 'asset',
    balance: 36950.15,
    syncLabel: 'Synced 2 hr ago',
    detail: 'Target-date fund',
  },
  {
    id: 'hal',
    name: 'Halcyon Rewards Card',
    institution: 'Halcyon',
    monogram: 'HL',
    mask: '4417',
    kind: 'credit',
    side: 'liability',
    balance: 2184.32,
    limit: 12000,
    apr: 22.4,
    minPayment: 35,
    dueLabel: '4 Jan',
    syncLabel: 'Synced 12 min ago',
    detail: 'Statement due 4 Jan',
  },
  {
    id: 'ald',
    name: 'Alder Reserve Card',
    institution: 'Alder',
    monogram: 'AL',
    mask: '9021',
    kind: 'credit',
    side: 'liability',
    balance: 1238.55,
    limit: 9000,
    apr: 19.9,
    minPayment: 40,
    dueLabel: '9 Jan',
    syncLabel: 'Synced 12 min ago',
    detail: 'Statement due 9 Jan',
  },
  {
    id: 'auto',
    name: 'Ridgeway Auto Loan',
    institution: 'Ridgeway',
    monogram: 'RG',
    mask: '5510',
    kind: 'loan',
    side: 'liability',
    balance: 11480.0,
    apr: 6.4,
    minPayment: 412,
    dueLabel: '1 Jan',
    syncLabel: 'Synced 2 hr ago',
    detail: 'Next payment 1 Jan · $412.00',
  },
]

export const accountGroups: { key: string; label: string; accountIds: string[] }[] = [
  { key: 'cash', label: 'Cash', accountIds: ['chk', 'sav'] },
  { key: 'investments', label: 'Investments', accountIds: ['brk', 'ira'] },
  { key: 'credit', label: 'Credit cards', accountIds: ['hal', 'ald'] },
  { key: 'loan', label: 'Auto loan', accountIds: ['auto'] },
]

export const assetsTotal = sumMoney(
    accounts.filter((account) => account.side === 'asset'),
    (account) => account.balance,
)

export const liabilitiesTotal = sumMoney(
    accounts.filter((account) => account.side === 'liability'),
    (account) => account.balance,
)

export const netWorthTotal = fromCents(toCents(assetsTotal) - toCents(liabilitiesTotal))

/* ------------------------------------------------------------------ */
/* Monthly ledger (Jan–Dec 2026, December through the 24th)            */
/* ------------------------------------------------------------------ */

interface MonthSeed {
  key: string
  short: string
  long: string
  income: number
  expenses: number
  drift: number
  liabilities: number
}

const monthSeeds: MonthSeed[] = [
  { key: 'jan', short: 'Jan', long: 'January 2026', income: 9240, expenses: 7120, drift: 900, liabilities: 19360 },
  { key: 'feb', short: 'Feb', long: 'February 2026', income: 9240, expenses: 6840, drift: -400, liabilities: 19020 },
  { key: 'mar', short: 'Mar', long: 'March 2026', income: 9480, expenses: 7480, drift: 1400, liabilities: 18640 },
  { key: 'apr', short: 'Apr', long: 'April 2026', income: 9480, expenses: 7210, drift: 700, liabilities: 18310 },
  { key: 'may', short: 'May', long: 'May 2026', income: 9600, expenses: 7640, drift: -600, liabilities: 17900 },
  { key: 'jun', short: 'Jun', long: 'June 2026', income: 9600, expenses: 7320, drift: 1100, liabilities: 17540 },
  { key: 'jul', short: 'Jul', long: 'July 2026', income: 9850, expenses: 7890, drift: 1600, liabilities: 17220 },
  { key: 'aug', short: 'Aug', long: 'August 2026', income: 13400, expenses: 8420, drift: -300, liabilities: 16930 },
  { key: 'sep', short: 'Sep', long: 'September 2026', income: 9850, expenses: 7450, drift: 900, liabilities: 16540 },
  { key: 'oct', short: 'Oct', long: 'October 2026', income: 9850, expenses: 7720, drift: 1300, liabilities: 16130 },
  { key: 'nov', short: 'Nov', long: 'November 2026', income: 10120, expenses: 8180, drift: 800, liabilities: 15780 },
  { key: 'dec', short: 'Dec', long: 'December 2026', income: 10120, expenses: 6940, drift: 1100, liabilities: 14902.87 },
]

const totalSavedCents = monthSeeds.reduce(
  (total, month) => total + toCents(month.income) - toCents(month.expenses),
  0,
)
const totalDriftCents = monthSeeds.reduce((total, month) => total + toCents(month.drift), 0)

export const openingNetWorth = fromCents(toCents(netWorthTotal) - totalSavedCents - totalDriftCents)

let runningNetWorthCents = toCents(openingNetWorth)

export const monthly: MonthlyPoint[] = monthSeeds.map((seed, index) => {
  const saved = fromCents(toCents(seed.income) - toCents(seed.expenses))
  runningNetWorthCents += toCents(saved) + toCents(seed.drift)
  const isLast = index === monthSeeds.length - 1
  const netWorth = isLast ? netWorthTotal : fromCents(runningNetWorthCents)
  if (isLast) runningNetWorthCents = toCents(netWorth)
  return {
    key: seed.key,
    short: seed.short,
    long: seed.long,
    income: seed.income,
    expenses: seed.expenses,
    saved,
    netWorth,
    assets: fromCents(toCents(netWorth) + toCents(seed.liabilities)),
    liabilities: seed.liabilities,
    partial: isLast,
  }
})

export const averageMonthlyExpenses = fromCents(
  Math.round(monthSeeds.reduce((total, month) => total + toCents(month.expenses), 0) / monthSeeds.length),
)

/* ------------------------------------------------------------------ */
/* Transactions                                                        */
/* ------------------------------------------------------------------ */

export const transactions: Transaction[] = [
  {
    id: 'tx-01',
    date: '2026-12-24',
    merchant: 'Northwind Coffee Roasters',
    category: 'Dining & coffee',
    accountId: 'ald',
    amount: -6.8,
    status: 'posted',
  },
  {
    id: 'tx-02',
    date: '2026-12-23',
    merchant: 'Meridian Payroll',
    category: 'Income',
    accountId: 'chk',
    amount: 4860,
    status: 'posted',
  },
  {
    id: 'tx-03',
    date: '2026-12-22',
    merchant: 'Atlas Market',
    category: 'Groceries & essentials',
    accountId: 'hal',
    amount: -128.42,
    status: 'pending',
    flag: 'review',
    note: 'Possible duplicate of the posted 21 Dec charge',
  },
  {
    id: 'tx-04',
    date: '2026-12-21',
    merchant: 'Helio Mobile',
    category: 'Subscriptions & health',
    accountId: 'hal',
    amount: -64,
    status: 'posted',
    flag: 'review',
    note: 'Previous six charges were $45.00',
  },
  {
    id: 'tx-05',
    date: '2026-12-21',
    merchant: 'Atlas Market',
    category: 'Groceries & essentials',
    accountId: 'hal',
    amount: -128.42,
    status: 'posted',
    note: 'Original charge — the 22 Dec charge is pending',
  },
  {
    id: 'tx-06',
    date: '2026-12-20',
    merchant: 'Meridian Rent',
    category: 'Housing & utilities',
    accountId: 'chk',
    amount: -2150,
    status: 'posted',
  },
  {
    id: 'tx-07',
    date: '2026-12-18',
    merchant: 'Fieldstone Grocer',
    category: 'Groceries & essentials',
    accountId: 'ald',
    amount: -92.35,
    status: 'posted',
  },
  {
    id: 'tx-08',
    date: '2026-12-17',
    merchant: 'Metro Transit',
    category: 'Transport',
    accountId: 'chk',
    amount: -42,
    status: 'posted',
  },
  {
    id: 'tx-09',
    date: '2026-12-16',
    merchant: 'Lumio Fitness',
    category: 'Subscriptions & health',
    accountId: 'ald',
    amount: -89,
    status: 'posted',
  },
  {
    id: 'tx-10',
    date: '2026-12-14',
    merchant: 'Nightjar Books',
    category: 'Shopping & leisure',
    accountId: 'hal',
    amount: -46.2,
    status: 'posted',
  },
  {
    id: 'tx-11',
    date: '2026-12-12',
    merchant: 'Ridgeway Auto Loan',
    category: 'Loan payment',
    accountId: 'chk',
    amount: -412,
    status: 'posted',
  },
  {
    id: 'tx-12',
    date: '2026-12-11',
    merchant: 'Lakeview Utilities',
    category: 'Housing & utilities',
    accountId: 'chk',
    amount: -168.24,
    status: 'posted',
  },
  {
    id: 'tx-13',
    date: '2026-12-10',
    merchant: 'Casa Lucia',
    category: 'Dining & coffee',
    accountId: 'ald',
    amount: -74.6,
    status: 'posted',
  },
  {
    id: 'tx-14',
    date: '2026-12-08',
    merchant: 'Harbor Rail',
    category: 'Travel & leisure',
    accountId: 'ald',
    amount: -36,
    status: 'posted',
  },
]

export function getAccount(accountId: string) {
  return accounts.find((account) => account.id === accountId)
}

/* ------------------------------------------------------------------ */
/* Spending mix                                                        */
/* ------------------------------------------------------------------ */

export const spendingMix: SpendingCategory[] = [
  { name: 'Housing & utilities', share: 0.33, tone: 'ink' },
  { name: 'Groceries & essentials', share: 0.17, tone: 'cobalt' },
  { name: 'Dining & coffee', share: 0.13, tone: 'cobalt-70' },
  { name: 'Shopping & leisure', share: 0.12, tone: 'cobalt-45' },
  { name: 'Subscriptions & health', share: 0.09, tone: 'ink-60' },
  { name: 'Loan payment', share: 0.06, tone: 'ink-45' },
  { name: 'Transport', share: 0.06, tone: 'ink-30' },
  { name: 'Travel & leisure', share: 0.04, tone: 'ink-20' },
]

/* ------------------------------------------------------------------ */
/* Reconciliation                                                      */
/* ------------------------------------------------------------------ */

const ledgerEntries: LedgerEntry[] = [
  {
    ref: 'REC-0921',
    record: 'Meridian Rent · 20 Dec',
    expected: -2150,
    actual: -2150,
    status: 'matched',
  },
  {
    ref: 'REC-0918',
    record: 'Halcyon refund · expected 19 Dec',
    expected: 120,
    actual: 0,
    status: 'unresolved',
    note: 'No matching credit in three statements',
  },
  {
    ref: 'REC-0914',
    record: 'Meridian Payroll · 23 Dec',
    expected: 4860,
    actual: 4860,
    status: 'matched',
  },
  {
    ref: 'REC-0911',
    record: 'Lakeview Utilities · 11 Dec',
    expected: -168.24,
    actual: -168.24,
    status: 'timing',
    note: 'Posted one business day after expected date',
  },
  {
    ref: 'REC-0904',
    record: 'Helio Mobile · 21 Dec',
    expected: -64,
    actual: -64,
    status: 'matched',
  },
]

export const reconciliation: ReconciliationSummary = {
  records: 128,
  matched: 124,
  timing: 3,
  unresolved: 1,
  unresolvedAmount: 120,
  matchRate: 124 / 128,
  entries: ledgerEntries,
}

/* ------------------------------------------------------------------ */
/* Attention queue (discrepancies + anomaly signals)                   */
/* ------------------------------------------------------------------ */

export const anomalies: Anomaly[] = [
  {
    id: 'AN-411',
    title: 'Refund not received',
    subject: 'Halcyon Rewards',
    detail: 'An expected $120.00 credit has not posted, five days after its 19 Dec expected date.',
    evidence: 'Return confirmation dated 22 Nov; no matching credit in three statement periods.',
    amountLabel: '$120.00',
    severity: 'high',
    detected: '19 Dec 2026',
    status: 'In investigation',
    destination: 'reconciliation',
    caseId: 'AF-2041',
  },
  {
    id: 'AN-408',
    title: 'Possible duplicate charge',
    subject: 'Atlas Market',
    detail: 'Two identical $128.42 charges, 31 hours apart; the 22 Dec charge is still pending.',
    evidence: 'Charges on 21 and 22 Dec, same merchant and amount. No second receipt found.',
    amountLabel: '$128.42',
    severity: 'high',
    detected: '22 Dec 2026',
    status: 'Open',
    destination: 'anomalies',
    caseId: 'AF-2038',
  },
  {
    id: 'AN-404',
    title: 'Subscription repriced',
    subject: 'Helio Mobile',
    detail: 'Recurring charge rose from $45.00 to $64.00 — a 42% increase with no plan change on record.',
    evidence: 'Six prior charges of $45.00; 21 Dec charge of $64.00.',
    amountLabel: '+$19.00 / mo',
    severity: 'medium',
    detected: '21 Dec 2026',
    status: 'Open',
    destination: 'anomalies',
    caseId: 'AF-2035',
  },
  {
    id: 'AN-399',
    title: 'Dining pattern shift',
    subject: 'Dining & coffee',
    detail: 'Four-week dining average is 1.8× the trailing 90-day baseline.',
    evidence: '$977.28 monthly average over 12 months; the last 28 days run 1.8× higher.',
    amountLabel: '1.8× baseline',
    severity: 'low',
    detected: '16 Dec 2026',
    status: 'Watching',
    destination: 'anomalies',
    openQuestion: 'Is the shift intentional, or should the baseline be reset?',
  },
]

/* ------------------------------------------------------------------ */
/* Investigations (illustrative previews)                              */
/* ------------------------------------------------------------------ */

export const cases: InvestigationCase[] = [
  {
    id: 'AF-2041',
    title: 'Missing refund',
    subject: 'Halcyon Rewards · $120.00',
    amountLabel: '$120.00',
    status: 'Active',
    opened: '19 Dec 2026',
    steps: [
      {
        time: '09:12',
        agent: 'Ledger agent',
        tone: 'cobalt',
        detail: 'Matched 3 refund-related credits to original purchases. One expected credit of $120.00 has no counterpart.',
      },
      {
        time: '09:13',
        agent: 'Evidence agent',
        tone: 'cobalt',
        detail: 'Pulled the return confirmation (22 Nov) and three statement periods for Halcyon Rewards.',
      },
      {
        time: '09:14',
        agent: 'Calculations agent',
        tone: 'ink',
        detail: 'Checked the arithmetic: $2,184.32 actual balance vs $2,064.32 if the $120.00 credit had posted.',
      },
      {
        time: '09:15',
        agent: 'Analyst agent',
        tone: 'signal',
        detail: 'Drafted a finding and left one question open for the merchant reference.',
      },
    ],
    finding: 'Refund likely issued by the merchant and not yet posted to the card.',
    openQuestion: 'Did the merchant issue a credit, and on which date?',
    evidence: ['Return confirmation · 22 Nov 2026', 'Halcyon Rewards statements · Oct–Dec', 'Expected credit · $120.00'],
    arithmetic: {
      left: { value: 2184.32, label: 'Halcyon balance today' },
      right: { value: 2064.32, label: 'if the refund had posted' },
      result: { value: 120, label: 'credit missing' },
    },
  },
  {
    id: 'AF-2038',
    title: 'Possible duplicate',
    subject: 'Atlas Market · $128.42',
    amountLabel: '$128.42',
    status: 'Needs your input',
    opened: '22 Dec 2026',
    steps: [
      {
        time: '10:04',
        agent: 'Ledger agent',
        tone: 'cobalt',
        detail: 'Found two identical card charges of $128.42, 31 hours apart (21 and 22 Dec).',
      },
      {
        time: '10:05',
        agent: 'Evidence agent',
        tone: 'cobalt',
        detail: 'The second charge is still pending; no receipt or subscription link was found.',
      },
      {
        time: '10:06',
        agent: 'Analyst agent',
        tone: 'signal',
        detail: 'Flagged for review: confirm with the merchant before treating it as a duplicate.',
      },
    ],
    finding: 'Likely a duplicate pending authorisation.',
    openQuestion: 'Was the second charge expected? Only you can confirm.',
    evidence: ['Atlas Market · 21 Dec · $128.42 · posted', 'Atlas Market · 22 Dec · $128.42 · pending'],
    arithmetic: {
      left: { value: 256.84, label: 'two $128.42 charges' },
      right: { value: 128.42, label: 'one purchase' },
      result: { value: 128.42, label: 'at risk while pending' },
    },
  },
  {
    id: 'AF-2035',
    title: 'Subscription repricing',
    subject: 'Helio Mobile · +$19.00 / mo',
    amountLabel: '+$19.00 / mo',
    status: 'Needs your input',
    opened: '21 Dec 2026',
    steps: [
      {
        time: '08:20',
        agent: 'Ledger agent',
        tone: 'cobalt',
        detail: 'Detected a price change from $45.00 to $64.00 on the 21 Dec charge.',
      },
      {
        time: '08:21',
        agent: 'Evidence agent',
        tone: 'cobalt',
        detail: 'The previous six charges were all $45.00; no plan change appears on record.',
      },
      {
        time: '08:22',
        agent: 'Analyst agent',
        tone: 'ink',
        detail: 'Classified as unexpected repricing. Suggested action: review the plan or contact the merchant.',
      },
    ],
    finding: 'Recurring charge increased 42% with no recorded plan change.',
    openQuestion: 'Keep the plan at $64.00, or downgrade — awaiting your decision.',
    evidence: ['Helio Mobile · 6 statements · $45.00', 'Helio Mobile · 21 Dec · $64.00'],
    arithmetic: {
      left: { value: 64, label: '21 Dec charge' },
      right: { value: 45, label: 'each of the prior six' },
      result: { value: 19, label: 'more every month' },
    },
  },
]

/* ------------------------------------------------------------------ */
/* Notices, bills, monitoring                                          */
/* ------------------------------------------------------------------ */

export const notices: Notice[] = [
  {
    id: 'nt-1',
    title: 'Refund not received',
    body: 'Halcyon Rewards · a $120.00 expected credit is five days past its 19 Dec date.',
    source: 'Reconciliation',
    time: '19 Dec',
    read: false,
    href: '/reconciliation',
  },
  {
    id: 'nt-2',
    title: 'Possible duplicate charge',
    body: 'Atlas Market · two $128.42 charges, 31 hours apart.',
    source: 'Anomaly detection',
    time: '22 Dec',
    read: false,
    href: '/anomalies',
  },
  {
    id: 'nt-3',
    title: 'Helio Mobile charge increased',
    body: '$45.00 → $64.00 on the 21 Dec charge.',
    source: 'Anomaly detection',
    time: '21 Dec',
    read: false,
    href: '/anomalies',
  },
  {
    id: 'nt-4',
    title: 'Accounts synced',
    body: 'Meridian, Halcyon, Alder and Northwind reported current balances.',
    source: 'Monitoring',
    time: 'Today, 06:12',
    read: true,
    href: '/monitoring',
  },
]

export const bills: Bill[] = [
  {
    id: 'bill-1',
    name: 'Meridian Rent',
    due: '28 Dec',
    dueSub: 'Due in 4 days',
    amount: 2150,
    account: 'Meridian Checking',
  },
  {
    id: 'bill-2',
    name: 'Ridgeway Auto Loan',
    due: '1 Jan',
    dueSub: 'Scheduled payment',
    amount: 412,
    account: 'Meridian Checking',
  },
  {
    id: 'bill-3',
    name: 'Halcyon Rewards Card',
    due: '4 Jan',
    dueSub: 'Minimum · $2,184.32 balance',
    amount: 35,
    amountNote: 'min',
    account: 'Halcyon Rewards',
  },
  {
    id: 'bill-4',
    name: 'Alder Reserve Card',
    due: '9 Jan',
    dueSub: 'Minimum · $1,238.55 balance',
    amount: 40,
    amountNote: 'min',
    account: 'Alder Reserve',
  },
]

export const monitoringFeed: MonitorEvent[] = [
  { id: 'mon-1', label: 'Meridian Checking & Savings synced', time: '12 min ago', tone: 'ok' },
  { id: 'mon-2', label: 'Halcyon Rewards & Alder Reserve synced', time: '12 min ago', tone: 'ok' },
  { id: 'mon-3', label: 'Anomaly scan flagged a possible duplicate', time: 'Today, 07:00', tone: 'signal' },
  { id: 'mon-4', label: 'Reconciliation run · 124 of 128 entries matched', time: 'Today, 06:30', tone: 'info' },
  { id: 'mon-5', label: 'Northwind Brokerage & Orchard Retirement synced', time: '2 hr ago', tone: 'ok' },
]

/* ------------------------------------------------------------------ */
/* Credit                                                              */
/* ------------------------------------------------------------------ */

export const creditCards = accounts.filter((account) => account.kind === 'credit')

export const creditTotals = {
  balance: sumMoney(creditCards, (card) => card.balance),
  limit: sumMoney(creditCards, (card) => card.limit ?? 0),
  minPayments: sumMoney(creditCards, (card) => card.minPayment ?? 0),
}

export const creditScoreHistory: CreditScorePoint[] = [
  { month: 'Jul', score: 742 },
  { month: 'Aug', score: 748 },
  { month: 'Sep', score: 751 },
  { month: 'Oct', score: 746 },
  { month: 'Nov', score: 752 },
  { month: 'Dec', score: 756 },
]

/* ------------------------------------------------------------------ */
/* Offers                                                              */
/* ------------------------------------------------------------------ */

const offerEstimate = (share: number, rate: number) =>
  `${formatCurrency(fromCents(Math.round(toCents(averageMonthlyExpenses) * share * rate)), { cents: true })} / mo`

export const offers: Offer[] = [
  {
    id: 'offer-1',
    card: 'Halcyon Rewards Card',
    title: '2% back on groceries',
    detail: 'Estimated on your 12-month average grocery spend. Excludes warehouse clubs.',
    estimate: offerEstimate(0.17, 0.02),
    tag: 'Synthetic offer',
  },
  {
    id: 'offer-2',
    card: 'Halcyon Rewards Card',
    title: '3% back on dining',
    detail: 'Estimated on your 12-month average dining and coffee spend.',
    estimate: offerEstimate(0.13, 0.03),
    tag: 'Synthetic offer',
  },
  {
    id: 'offer-3',
    card: 'Alder Reserve Card',
    title: '2% back on transit & fuel',
    detail: 'Estimated on your 12-month average transport spend.',
    estimate: offerEstimate(0.06, 0.02),
    tag: 'Synthetic offer',
  },
]

export const rewardsTracked = 318.4
