import {
  Activity,
  CreditCard,
  FlaskConical,
  Landmark,
  LayoutDashboard,
  Network,
  Radar,
  Scale,
  Tag,
  type LucideIcon,
} from 'lucide-react'

export type ModuleGroup = 'Observe' | 'Reconcile' | 'Investigate' | 'Optimize' | 'Monitor'

export interface ModuleDef {
  slug: string
  index: string
  name: string
  navLabel: string
  group: ModuleGroup
  href: string
  icon: LucideIcon
  lead: string
  accentWord: string
  description: string
  phase: string
  capabilities: string[]
  badge?: string
  emptyTitle: string
  emptyBody: string
}

export const modules: ModuleDef[] = [
  {
    slug: 'overview',
    index: '01',
    name: 'Overview',
    navLabel: 'Overview',
    group: 'Observe',
    href: '/dashboard',
    icon: LayoutDashboard,
    lead: 'Financial',
    accentWord: 'overview',
    description: 'Your whole position in one place: balances, cash flow, open questions and what the ledger is telling you.',
    phase: 'Overview',
    capabilities: [],
    emptyTitle: 'The ledger is quiet',
    emptyBody: 'This workspace holds only what you connect. No accounts, statements or records have been added yet.',
  },
  {
    slug: 'accounts',
    index: '02',
    name: 'Accounts & Transactions',
    navLabel: 'Accounts & transactions',
    group: 'Observe',
    href: '/accounts',
    icon: Landmark,
    lead: 'Accounts &',
    accentWord: 'transactions',
    description:
      'Every connected institution, balance and movement in one unified ledger — with sync health visible at a glance.',
    phase: 'Coming soon · no connections active',
    capabilities: [
      'Connected banks, cards and investment accounts',
      'Unified transaction history with categories and notes',
      'CSV and OFX statement imports',
      'Per-account sync status and history',
      'Duplicate-aware transaction matching',
    ],
    emptyTitle: 'No accounts connected yet',
    emptyBody:
      'Once connections or statement imports open, your institutions and transactions will appear here. Nothing is added to this workspace without your approval.',
  },
  {
    slug: 'reconciliation',
    index: '03',
    name: 'Financial Reconciliation',
    navLabel: 'Reconciliation',
    group: 'Reconcile',
    href: '/reconciliation',
    icon: Scale,
    lead: 'Financial',
    accentWord: 'reconciliation',
    description:
      'Expected amounts set against what actually posted. Every difference is counted, classified and traceable to its source records.',
    phase: 'Illustrative preview · 1 sample difference',
    capabilities: [
      'Expected versus actual amount comparison',
      'Transaction matching across accounts',
      'Duplicate transaction detection',
      'Missing payments and refunds',
      'Unresolved discrepancy register',
    ],
    badge: '1',
    emptyTitle: 'Nothing to reconcile yet',
    emptyBody:
      'Reconciliation compares what you expect with what posted. Add accounts or import statements to start a ledger, and every difference will be listed here.',
  },
  {
    slug: 'anomalies',
    index: '04',
    name: 'Anomaly Detection',
    navLabel: 'Anomaly detection',
    group: 'Reconcile',
    href: '/anomalies',
    icon: Radar,
    lead: 'Anomaly',
    accentWord: 'detection',
    description:
      'Unusual movements are surfaced with a severity and the evidence behind them — never a vague alert.',
    phase: 'Illustrative preview · 4 sample signals',
    capabilities: [
      'Unusual transaction screening',
      'Unexpected subscription repricing',
      'Spending pattern baselines',
      'Severity scoring with supporting evidence',
      'Anomaly lifecycle from signal to resolution',
    ],
    badge: '4',
    emptyTitle: 'No baseline to watch yet',
    emptyBody:
      'Anomaly detection needs history to compare against. This workspace has no records yet, so there is nothing to monitor for unusual activity.',
  },
  {
    slug: 'investigations',
    index: '05',
    name: 'Multi-Agent Investigations',
    navLabel: 'Investigations',
    group: 'Investigate',
    href: '/investigations',
    icon: Network,
    lead: 'Multi-agent',
    accentWord: 'investigations',
    description:
      'Specialized agents read the ledger, retrieve evidence and check the arithmetic — then show their work in a timeline you can follow.',
    phase: 'Illustrative preview · agents do not run',
    capabilities: [
      'Investigation timelines with agent activity',
      'Evidence trails linked to source records',
      'Deterministic financial calculations',
      'Findings and unresolved questions',
      'Human-readable explanations',
    ],
    badge: '1',
    emptyTitle: 'No investigation to open',
    emptyBody:
      'Investigations start from real records in your workspace. With no accounts connected there is nothing to investigate — the demo workspace shows how a case unfolds.',
  },
  {
    slug: 'simulator',
    index: '06',
    name: 'Financial Scenario Simulator',
    navLabel: 'Scenario simulator',
    group: 'Investigate',
    href: '/simulator',
    icon: FlaskConical,
    lead: 'Scenario',
    accentWord: 'simulator',
    description:
      'Test a decision before you make it. Compare debt payoff, savings and large purchases against your own numbers.',
    phase: 'Fixed illustrative scenario',
    capabilities: [
      'What-if scenarios',
      'Debt repayment paths',
      'Savings projections',
      'Large purchase impact analysis',
      'Side-by-side decision comparison',
    ],
    emptyTitle: 'No numbers to simulate yet',
    emptyBody:
      'Scenarios run against your balances and cash flow. Connect an account or import a statement first; until then no projections are shown.',
  },
  {
    slug: 'credit',
    index: '07',
    name: 'Credit Intelligence',
    navLabel: 'Credit intelligence',
    group: 'Optimize',
    href: '/credit',
    icon: CreditCard,
    lead: 'Credit',
    accentWord: 'intelligence',
    description:
      'Card balances, utilization and due dates in one place — alongside a credit score history you keep yourself.',
    phase: 'Preview · no credit bureau access',
    capabilities: [
      'Card balances and available credit',
      'Utilization across every card',
      'Upcoming payment dates',
      'User-provided score history',
      'Credit health observations',
    ],
    emptyTitle: 'No credit accounts yet',
    emptyBody:
      'Connect a card or import a statement to see balances, utilization and payment dates. Score history stays empty until you add it yourself.',
  },
  {
    slug: 'offers',
    index: '08',
    name: 'Offers & Cashback',
    navLabel: 'Offers & cashback',
    group: 'Optimize',
    href: '/offers',
    icon: Tag,
    lead: 'Offers &',
    accentWord: 'cashback',
    description:
      'See which card earns what. Offers, tracked cashback and benefit comparisons, matched to how you actually spend.',
    phase: 'Illustrative preview · synthetic offers',
    capabilities: [
      'Card reward opportunities',
      'Merchant offers matched to spending',
      'Cashback tracking',
      'Card benefit comparisons',
      'Reward optimization estimates',
    ],
    emptyTitle: 'No cards to compare yet',
    emptyBody:
      'Offers are matched against your cards and spending. Add a card or import a statement to see reward opportunities and tracked cashback.',
  },
  {
    slug: 'monitoring',
    index: '09',
    name: 'Continuous Financial Monitoring',
    navLabel: 'Monitoring',
    group: 'Monitor',
    href: '/monitoring',
    icon: Activity,
    lead: 'Continuous',
    accentWord: 'monitoring',
    description:
      'The always-on layer: sync health, upcoming bills, anomaly scans and investigation updates in one activity record.',
    phase: 'Preview · illustrative notifications',
    capabilities: [
      'Important financial alerts',
      'Upcoming bills',
      'Detected anomaly notifications',
      'Investigation status updates',
      'Account synchronization notifications',
    ],
    emptyTitle: 'Nothing to monitor yet',
    emptyBody:
      'Monitoring watches accounts once they are connected. With an empty workspace there are no syncs, bills or alerts to report.',
  },
]

export const overviewModule = modules[0]

export const moduleGroups: { group: ModuleGroup; label: string; items: ModuleDef[] }[] = (
  ['Observe', 'Reconcile', 'Investigate', 'Optimize', 'Monitor'] as ModuleGroup[]
).map((group) => ({
  group,
  label: group,
  items: modules.filter((module) => module.group === group),
}))

export const journeyModules = modules.filter((module) => module.slug !== 'overview')

export function getModule(slug: string) {
  return modules.find((module) => module.slug === slug)
}

export function getModuleByPath(pathname: string) {
  const clean = pathname.replace(/\/+$/, '') || '/'
  if (clean === '/' || clean === '/dashboard') return overviewModule
  const slug = clean.split('/')[1]
  return modules.find((module) => module.slug === slug) ?? overviewModule
}
