'use client'

import type { CSSProperties } from 'react'
import { ArrowRight, FileUp, FlaskConical, Landmark } from 'lucide-react'
import { useWorkspace } from '@/components/workspace/workspace-provider'

const delay = (ms: number) => ({ animationDelay: `${ms}ms` }) as CSSProperties

const upcomingActions = [
  {
    title: 'Connect accounts',
    body: 'Link banks, cards and investments for one reconciled picture.',
    cta: 'Connect accounts',
    icon: Landmark,
  },
  {
    title: 'Import statements',
    body: 'Bring in CSV or OFX exports to rebuild your transaction history.',
    cta: 'Import statements',
    icon: FileUp,
  },
]

const steps = [
  {
    index: '01',
    title: 'Connect',
    body: 'Link an account or import a statement. Nothing is added without your approval.',
  },
  {
    index: '02',
    title: 'Reconcile',
    body: 'Expected amounts meet what posted, and every difference is counted and labelled.',
  },
  {
    index: '03',
    title: 'Investigate',
    body: 'Illustrative agents and deterministic checks would follow the evidence — preview the experience in the demo.',
  },
]

export function PersonalOverview() {
  const { setMode } = useWorkspace()

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <header className="reveal border-b border-ink/10 pb-4">
        <div className="max-w-2xl">
          <p className="eyebrow text-ink/55">
            <span className="text-cobalt">01</span> / Personal overview
          </p>
          <h1 className="mt-2 text-[2rem] font-medium leading-[1.05] tracking-[-0.035em] text-balance text-ink sm:text-[2.35rem]">
            Financial{' '}
            <span className="font-serif font-normal italic tracking-[-0.01em] text-cobalt">overview</span>
          </h1>
          <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-ink/70">
            This personal workspace is empty. No financial data has been added.
          </p>
        </div>
      </header>

      <section
        aria-labelledby="empty-ledger-heading"
        className="reveal relative overflow-hidden rounded-lg bg-navy text-paper"
        style={delay(60)}
      >
        <div aria-hidden="true" className="absolute inset-0 bg-grid-dark opacity-90" />
        <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:gap-12 lg:p-10">
          <div className="flex flex-col justify-between gap-8">
            <div>
              <div className="flex items-center gap-3">
                <span className="eyebrow text-paper/50">Personal workspace</span>
                <span className="rounded-full border border-white/15 bg-white/[0.05] px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.14em] text-paper/60">
                  Empty
                </span>
              </div>
              <h2
                id="empty-ledger-heading"
                className="mt-6 max-w-md text-3xl font-medium leading-[1.05] tracking-[-0.03em] text-balance text-paper sm:text-4xl"
              >
                The ledger is{' '}
                <span className="font-serif font-normal italic text-cobalt-bright">quiet.</span>
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-paper/75">
                No accounts, statements or records have been added yet, so there are no balances to show.
                When connections open, AFIP will only ever display what you approve.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {['Empty', 'No data shown', 'Change anytime'].map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-paper/60"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => setMode('demo')}
              className="group flex w-full items-start gap-4 rounded-lg bg-cobalt p-4 text-left text-white transition-colors hover:bg-cobalt/90 sm:p-5"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-white/10">
                <FlaskConical className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">Explore the demo workspace</span>
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-white/75">
                  Open a synthetic financial life: accounts, cash flow, alerts and illustrative
                  investigations.
                </span>
              </span>
            </button>

            <div className="grid gap-3 sm:grid-cols-2">
              {upcomingActions.map((action) => {
                const Icon = action.icon
                return (
                  <div
                    key={action.title}
                    className="flex h-full flex-col rounded-lg border border-white/12 bg-white/[0.04] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Icon className="size-4 text-paper/70" aria-hidden="true" />
                      <span className="rounded-full border border-white/12 px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.12em] text-paper/45">
                        Coming soon
                      </span>
                    </div>
                    <p className="mt-3 text-sm font-medium text-paper">{action.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-paper/55">{action.body}</p>
                    <button
                      type="button"
                      disabled
                      title="Not enabled in this prototype"
                      className="mt-4 inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-md border border-white/15 px-3 py-2 text-xs font-medium text-paper/45"
                    >
                      {action.cta}
                    </button>
                  </div>
                )
              })}
            </div>
            <p className="px-1 text-[11px] leading-relaxed text-paper/55">
              Preview only. No real accounts are accessed and nothing is imported in this prototype.
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="what-appears-heading"
        className="reveal grid gap-6 border-t border-ink/10 pt-6 md:grid-cols-4"
        style={delay(120)}
      >
        <div>
          <p className="eyebrow text-ink/55">What appears here</p>
          <h2 id="what-appears-heading" className="mt-2 text-base font-medium text-ink">
            Once something is connected
          </h2>
        </div>
        {steps.map((step) => (
          <div key={step.index} className="border-l border-ink/12 pl-4">
            <p className="tnum text-[10px] font-medium tracking-[0.14em] text-cobalt">{step.index}</p>
            <h3 className="mt-2 text-sm font-medium text-ink">{step.title}</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-ink/70">{step.body}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
