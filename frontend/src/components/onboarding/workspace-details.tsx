import type { ReactNode } from 'react'
import {
  ArrowRight,
  ChartNoAxesCombined,
  FileSpreadsheet,
  FlaskConical,
  Info,
  Landmark,
  PiggyBank,
  Radar,
  ReceiptText,
  RefreshCw,
  TrendingUp,
} from 'lucide-react'
import type { EntryModeId } from '@/lib/onboarding'
import { cn } from '@/lib/utils'
import { DemoSparkline } from './sparkline'

const CONNECT_STEPS = [
  {
    title: 'Choose your institutions',
    body: 'Pick the banks, cards, and brokerages you want in view.',
  },
  {
    title: 'Approve read-only access',
    body: 'You authorize each one inside your bank’s own secure flow.',
  },
  {
    title: 'AFIP takes it from there',
    body: 'Balances and transactions reconcile into one clean ledger.',
  },
]

const IMPORT_STEPS = [
  {
    title: 'Upload a CSV or OFX',
    body: 'Use an export from your bank — most major banks offer both formats.',
  },
  {
    title: 'Review the mapping',
    body: 'AFIP proposes categories and matches. Nothing is committed until you say so.',
  },
  {
    title: 'Keep one clean ledger',
    body: 'Imported history sits alongside future connections in a single timeline.',
  },
]

const IMPORT_ROWS = [
  {
    raw: 'SQ *COFFEE LAB 0412',
    merchant: 'Coffee Lab',
    category: 'Dining',
    amount: '−$6.40',
  },
  {
    raw: 'ACME PAYROLL DIRECT',
    merchant: 'Acme Studio',
    category: 'Income',
    amount: '+$4,250.00',
  },
  {
    raw: 'AMZN MKTP US*2K4L9',
    merchant: 'Amazon',
    category: 'Shopping',
    amount: '−$38.17',
  },
]

const DEMO_STATS = [
  { label: 'Accounts', value: '3', highlight: false },
  { label: 'Transactions', value: '1,284', highlight: false },
  { label: 'Example flags', value: '6', highlight: true },
]

const DEMO_PREVIEW_ITEMS = [
  {
    name: 'Reconciler',
    icon: RefreshCw,
    description: 'Illustrative interface sample. No reconciliation has been run.',
    status: 'Preview',
    chip: 'bg-secondary text-foreground/75',
  },
  {
    name: 'Sentinel',
    icon: Radar,
    description: 'Illustrative interface sample. No analysis has been run.',
    status: 'Preview',
    chip: 'bg-signal/10 text-signal-ink',
  },
  {
    name: 'Prospector',
    icon: PiggyBank,
    description: 'Illustrative interface sample. No offers have been evaluated.',
    status: 'Preview',
    chip: 'bg-primary/10 text-primary',
  },
  {
    name: 'Strategist',
    icon: ChartNoAxesCombined,
    description: 'Illustrative interface sample. No scenarios have been generated.',
    status: 'Preview',
    chip: 'bg-foreground text-background',
  },
]

const SKIP_ROWS = [
  { icon: Landmark, label: 'Connect accounts', status: 'Coming soon', available: false },
  { icon: FileSpreadsheet, label: 'Import statements', status: 'Coming soon', available: false },
  { icon: FlaskConical, label: 'Demo workspace', status: 'Available now', available: true },
]

export function WorkspaceDetails({ mode }: { mode: EntryModeId }) {
  if (mode === 'connect') return <ConnectDetails />
  if (mode === 'import') return <ImportDetails />
  if (mode === 'demo') return <DemoDetails />
  return <SkipDetails />
}

function PanelHeader({
  eyebrow,
  title,
  aside,
}: {
  eyebrow: string
  title: string
  aside?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div>
        <p className="eyebrow text-muted-foreground">{eyebrow}</p>
        <h2
          id="workspace-details-heading"
          className="mt-2 font-serif text-[1.85rem] leading-[1.05] tracking-[-0.01em] sm:text-[2.15rem]"
        >
          {title}
        </h2>
      </div>
      {aside}
    </div>
  )
}

function ConnectDetails() {
  return (
    <section
      aria-labelledby="workspace-details-heading"
      className="rounded-2xl border border-border bg-card p-6 sm:p-8 lg:p-10"
    >
      <PanelHeader
        eyebrow="What comes next"
        title="How connecting will work"
        aside={
          <p className="max-w-[32ch] text-[13px] leading-relaxed text-muted-foreground">
            A preview of the flow — nothing connects without your approval.
          </p>
        }
      />

      <ol className="mt-8 grid gap-6 md:grid-cols-3 md:gap-0">
        {CONNECT_STEPS.map((step, index) => (
          <li
            key={step.title}
            className={cn(
              'md:px-7',
              index === 0 && 'md:pl-0',
              index > 0 && 'md:border-l md:border-border',
              index === CONNECT_STEPS.length - 1 && 'md:pr-0',
            )}
          >
            <div className="flex items-center gap-3 md:block">
              <span
                aria-hidden="true"
                className="font-serif text-[1.45rem] italic leading-none text-primary"
              >
                {`0${index + 1}`}
              </span>
              <span aria-hidden="true" className="h-px flex-1 bg-border md:hidden" />
            </div>
            <h3 className="mt-3 text-[15px] font-semibold leading-snug">{step.title}</h3>
            <p className="mt-1.5 max-w-[32ch] text-[13.5px] leading-relaxed text-muted-foreground">
              {step.body}
            </p>
          </li>
        ))}
      </ol>

      <p className="mt-8 flex items-start gap-2.5 rounded-xl border border-border/80 bg-background px-4 py-3 text-[13px] leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        No institution is connected yet — your workspace stays clean until you approve one.
      </p>
    </section>
  )
}

function ImportDetails() {
  return (
    <section
      aria-labelledby="workspace-details-heading"
      className="rounded-2xl border border-border bg-card p-6 sm:p-8 lg:p-10"
    >
      <PanelHeader
        eyebrow="What comes next"
        title="From statement to ledger"
        aside={
          <p className="max-w-[32ch] text-[13px] leading-relaxed text-muted-foreground">
            A preview of the flow — no files are processed in this build.
          </p>
        }
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-10">
        <ol className="space-y-5 lg:col-span-5">
          {IMPORT_STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-3.5">
              <span
                aria-hidden="true"
                className="mt-0.5 font-serif text-[1.3rem] italic leading-none text-primary"
              >
                {`0${index + 1}`}
              </span>
              <div>
                <h3 className="text-[15px] font-semibold leading-snug">{step.title}</h3>
                <p className="mt-1 max-w-[38ch] text-[13.5px] leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="lg:col-span-7">
          <div className="rounded-xl border border-border bg-background p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
              <p className="eyebrow whitespace-nowrap text-muted-foreground">Sample mapping</p>
              <span className="whitespace-nowrap rounded-full bg-secondary px-2.5 py-1 text-[10px] font-semibold uppercase leading-none tracking-[0.12em] text-muted-foreground">
                Illustrative only
              </span>
            </div>

            <ul className="mt-3 divide-y divide-border/70">
              {IMPORT_ROWS.map((row) => (
                <li
                  key={row.raw}
                  className="flex flex-col gap-2 py-3.5 first:pt-1 last:pb-0 sm:flex-row sm:items-center sm:gap-3"
                >
                  <span className="truncate text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground sm:w-[43%] sm:shrink-0">
                    {row.raw}
                  </span>
                  <ArrowRight
                    className="hidden size-3.5 shrink-0 text-primary sm:block"
                    aria-hidden="true"
                  />
                  <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="truncate text-[13px] font-medium">
                        {row.merchant}
                      </span>
                      <span className="inline shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium leading-none text-muted-foreground">
                        {row.category}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'shrink-0 text-[12px] font-medium tabular-nums',
                        row.amount.startsWith('+') ? 'text-primary' : 'text-muted-foreground',
                      )}
                    >
                      {row.amount}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-3 text-[12.5px] leading-relaxed text-muted-foreground">
            A small taste of how raw descriptors become readable entries. Nothing is
            imported until you review and confirm.
          </p>
        </div>
      </div>
    </section>
  )
}

function DemoDetails() {
  return (
    <section
      aria-labelledby="workspace-details-heading"
      className="rounded-2xl border border-border bg-card p-6 sm:p-8 lg:p-10"
    >
      <PanelHeader
        eyebrow="Inside the demo"
        title="A full financial life, invented."
        aside={
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-[10.5px] font-semibold uppercase leading-none tracking-[0.12em] text-signal-ink">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
            Synthetic data
          </span>
        }
      />

      <div className="mt-8 grid gap-9 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <p className="eyebrow text-muted-foreground">Synthetic net position</p>
          <p className="mt-2.5 font-serif text-[3rem] leading-none tracking-[-0.015em]">
            $48,260<span className="text-[1.45rem] text-muted-foreground">.00</span>
          </p>
          <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px] text-muted-foreground">
            <span className="inline-flex items-center gap-1 font-medium text-primary">
              <TrendingUp className="size-3.5" aria-hidden="true" />
              +12.4%
            </span>
            over 14 synthetic months
          </p>

          <div className="mt-5 rounded-xl border border-border bg-background p-4">
            <div className="relative h-[92px] w-full text-primary">
              <DemoSparkline className="size-full" />
            </div>
            <div className="mt-2.5 flex justify-between text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground/80">
              <span>14 months ago</span>
              <span>Today</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <dl className="grid grid-cols-3 gap-3 border-b border-border pb-6 sm:gap-4">
            {DEMO_STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="text-[10px] font-semibold uppercase leading-none tracking-[0.08em] text-muted-foreground sm:text-[11px] sm:tracking-[0.14em]">
                  {stat.label}
                </dt>
                <dd
                  className={cn(
                    'mt-2 font-serif text-[1.8rem] leading-none tracking-[-0.01em] sm:text-[2.25rem]',
                    stat.highlight ? 'text-signal-ink' : 'text-foreground',
                  )}
                >
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>

          <p className="eyebrow mt-6 text-muted-foreground">Illustrative feature previews</p>
          <ul className="mt-4 space-y-4">
            {DEMO_PREVIEW_ITEMS.map(({ name, icon: Icon, description, status, chip }) => (
              <li key={name} className="flex items-start gap-3.5">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <h3 className="text-[14px] font-semibold leading-tight">{name}</h3>
                    <span
                      className={cn(
                        'inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase leading-none tracking-[0.1em]',
                        chip,
                      )}
                    >
                      {status}
                    </span>
                  </div>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function SkipDetails() {
  return (
    <section
      aria-labelledby="workspace-details-heading"
      className="rounded-2xl border border-border bg-card p-6 sm:p-8 lg:p-10"
    >
      <PanelHeader
        eyebrow="Your workspace today"
        title="An empty ledger, ready when you are."
        aside={
          <span className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1.5 text-[10.5px] font-semibold uppercase leading-none tracking-[0.12em] text-muted-foreground">
            0 entries
          </span>
        }
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-xl border border-border bg-background">
            <div
              aria-hidden="true"
              className="grid grid-cols-[1fr_auto] items-center gap-4 border-b border-border px-4 py-2.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/70 sm:grid-cols-[1fr_1fr_auto]"
            >
              <span>Description</span>
              <span className="hidden sm:block">Category</span>
              <span>Amount</span>
            </div>
            <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
              <span
                aria-hidden="true"
                className="flex size-11 items-center justify-center rounded-full border border-dashed border-foreground/25 text-muted-foreground"
              >
                <ReceiptText className="size-5" />
              </span>
              <p className="mt-3.5 font-serif text-[1.55rem] leading-none">
                Nothing here yet.
              </p>
              <p className="mt-2 text-[13px] text-muted-foreground">
                Your first transaction will land here.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <p className="eyebrow text-muted-foreground">Available in your workspace</p>
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {SKIP_ROWS.map(({ icon: Icon, label, status, available }) => (
              <li
                key={label}
                className="flex items-center justify-between gap-4 py-3.5"
              >
                <span className="flex items-center gap-2.5 text-[13.5px] font-medium">
                  <Icon
                    className={cn(
                      'size-4',
                      available ? 'text-primary' : 'text-muted-foreground',
                    )}
                    aria-hidden="true"
                  />
                  {label}
                </span>
                <span
                  className={cn(
                    'text-[10px] font-semibold uppercase tracking-[0.1em]',
                    available ? 'text-primary' : 'text-muted-foreground',
                  )}
                >
                  {status}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
            The demo is ready now if you’d like to look around before connecting anything
            real.
          </p>
        </div>
      </div>
    </section>
  )
}
