import {
  ArrowRight,
  CircleCheck,
  Clock3,
  CreditCard,
  FileSpreadsheet,
  Landmark,
  LockKeyhole,
  ReceiptText,
  TrendingUp,
} from 'lucide-react'
import type { EntryMode, EntryModeId } from '@/lib/onboarding'
import { cn } from '@/lib/utils'
import { DemoSparkline } from './sparkline'

export function BriefingPanel({ option }: { option: EntryMode }) {
  const isAvailable = option.availability === 'available'
  const StatusIcon = isAvailable ? CircleCheck : Clock3

  return (
    <aside aria-label="Preview of your selected path" className="lg:sticky lg:top-5">
      <div className="relative overflow-hidden rounded-2xl bg-foreground text-background">
        <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0" />

        <div className="relative p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <p className="eyebrow text-background/50">In preview</p>
            <p className="text-[11px] font-medium tabular-nums tracking-[0.08em] text-background/45">
              <span className="text-background">{option.index}</span> / 04
            </p>
          </div>

          <div key={option.id} className="mt-3.5 motion-safe:animate-preview-enter">
            <div className="relative h-[158px] overflow-hidden rounded-xl border border-background/10 bg-background/[0.035]">
              <BriefingVisual mode={option.id} />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5">
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9.5px] font-semibold uppercase leading-none tracking-[0.1em]',
                  isAvailable
                    ? 'bg-primary-soft/15 text-primary-soft'
                    : 'bg-signal/15 text-signal',
                )}
              >
                <StatusIcon className="size-3" strokeWidth={2.25} aria-hidden="true" />
                {option.badge}
              </span>
            </div>

            <h2 className="mt-2.5 font-serif text-[1.55rem] leading-[1.08] tracking-[-0.01em] sm:text-[1.65rem]">
              {option.briefing.title}
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-background/70">
              {option.briefing.body}
            </p>

            <ul aria-label="Key details" className="mt-4 flex flex-wrap gap-1.5">
              {option.briefing.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-background/15 px-2.5 py-1 text-[10.5px] leading-none text-background/75"
                >
                  {tag}
                </li>
              ))}
            </ul>
          </div>

          <p role="status" aria-atomic="true" className="sr-only">
            {`${option.title} selected. ${option.badge}. ${option.briefing.title} ${option.briefing.body}`}
          </p>
        </div>
      </div>
    </aside>
  )
}

function BriefingVisual({ mode }: { mode: EntryModeId }) {
  if (mode === 'connect') return <ConnectVisual />
  if (mode === 'import') return <ImportVisual />
  if (mode === 'demo') return <DemoVisual />
  return <SkipVisual />
}

function ConnectVisual() {
  const institutions = [
    { label: 'Checking', icon: Landmark },
    { label: 'Card', icon: CreditCard },
    { label: 'Brokerage', icon: TrendingUp },
  ]

  return (
    <div className="relative h-full w-full px-4 pb-3 pt-3.5" aria-hidden="true">
      <div className="flex items-center justify-between text-[9.5px] font-semibold uppercase tracking-[0.15em] text-background/45">
        <span>Your institutions</span>
        <span className="text-background/70">AFIP</span>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-1.5">
        <ul className="flex flex-col gap-1.5">
          {institutions.map(({ label, icon: Icon }) => (
            <li
              key={label}
              className="flex items-center gap-1.5 rounded-lg border border-background/12 bg-background/[0.05] px-2 py-1.5 text-[10.5px] font-medium leading-none text-background/85"
            >
              <Icon className="size-3.5 text-background/50" />
              {label}
            </li>
          ))}
        </ul>

        <svg
          viewBox="0 0 120 72"
          preserveAspectRatio="none"
          fill="none"
          className="h-[74px] min-w-0 flex-1 text-background/35"
        >
          <path
            d="M0 12 C 34 12, 46 36, 74 36"
            className="signal-path"
            stroke="currentColor"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M0 36 H 74"
            className="signal-path"
            stroke="currentColor"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M0 60 C 34 60, 46 36, 74 36"
            className="signal-path"
            stroke="currentColor"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M74 36 H 120"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeDasharray="2 4"
            vectorEffect="non-scaling-stroke"
          />
          <circle cx="74" cy="36" r="2.4" className="fill-primary-soft" />
        </svg>

        <div className="flex shrink-0 flex-col items-center gap-1.5">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground ring-[5px] ring-primary/25">
            <LockKeyhole className="size-[18px]" />
          </span>
          <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-background/50">
            Read-only
          </span>
        </div>
      </div>
    </div>
  )
}

function ImportVisual() {
  const rows = [
    { merchant: 'Coffee Lab', amount: '−$6.40' },
    { merchant: 'Acme Studio', amount: '+$4,250' },
    { merchant: 'Corner Market', amount: '−$82.15' },
  ]

  return (
    <div className="flex h-full w-full items-center gap-2 px-3.5" aria-hidden="true">
      <div className="w-[108px] shrink-0 rounded-lg border border-background/12 bg-background/[0.05] p-2.5 xl:w-[116px]">
        <div className="flex items-center gap-1.5 text-[9.5px] font-medium leading-none text-background/75">
          <FileSpreadsheet className="size-3.5 shrink-0 text-background/50" />
          <span className="truncate">statement.ofx</span>
        </div>
        <div className="mt-3 space-y-1.5">
          <span className="block h-1.5 w-full rounded-full bg-background/12" />
          <span className="block h-1.5 w-4/5 rounded-full bg-background/12" />
          <span className="block h-1.5 w-3/5 rounded-full bg-background/12" />
          <span className="block h-1.5 w-5/6 rounded-full bg-background/12" />
        </div>
      </div>

      <div className="flex w-6 shrink-0 items-center gap-1 xl:w-10">
        <span className="hidden h-px flex-1 bg-background/20 xl:block" />
        <span className="flex size-6 items-center justify-center rounded-full border border-background/12 bg-background/[0.06]">
          <ArrowRight className="size-3 text-background/70" />
        </span>
        <span className="hidden h-px flex-1 bg-background/20 xl:block" />
      </div>

      <div className="min-w-0 flex-1 rounded-lg border border-background/12 bg-background/[0.05] p-2.5">
        <div className="flex items-center justify-between text-[8.5px] font-semibold uppercase tracking-[0.14em] text-background/40">
          <span>Ledger</span>
          <span>Sample</span>
        </div>
        <ul className="mt-1.5 divide-y divide-background/[0.08]">
          {rows.map((row) => (
            <li
              key={row.merchant}
              className="flex items-center justify-between gap-1.5 py-1.5 text-[10px] leading-none"
            >
              <span className="truncate text-background/80">{row.merchant}</span>
              <span className="shrink-0 tabular-nums text-background/50">{row.amount}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function DemoVisual() {
  return (
    <div
      className="flex h-full w-full flex-col justify-between px-4 py-3.5"
      aria-hidden="true"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[9.5px] font-semibold uppercase tracking-[0.15em] text-background/45">
            Synthetic net position
          </p>
          <p className="mt-1.5 font-serif text-[1.95rem] leading-none tracking-[-0.01em]">
            $48,260<span className="text-[1.05rem] text-background/45">.00</span>
          </p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <span className="rounded-full border border-signal/40 bg-signal/10 px-2 py-1 text-[8.5px] font-semibold uppercase leading-none tracking-[0.14em] text-signal">
            Synthetic
          </span>
          <span className="text-[11px] font-medium tabular-nums text-primary-soft">
            +12.4% · 14 mo
          </span>
        </div>
      </div>

      <div className="relative mt-2 h-[58px] w-full text-primary-soft">
        <DemoSparkline className="size-full" />
      </div>
    </div>
  )
}

function SkipVisual() {
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center px-4 text-center"
      aria-hidden="true"
    >
      <span className="flex size-11 items-center justify-center rounded-full border border-dashed border-background/25 text-background/55">
        <ReceiptText className="size-5" />
      </span>
      <p className="mt-3 font-serif text-[1.35rem] leading-none text-background/90">
        The ledger is quiet.
      </p>
      <p className="mt-2 text-[11.5px] text-background/50">
        0 accounts · 0 transactions · 0 files
      </p>
      <span className="mt-3.5 inline-flex items-center rounded-full border border-background/12 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-background/45">
        Ready when you are
      </span>
    </div>
  )
}
