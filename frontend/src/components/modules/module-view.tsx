'use client'

import type { ComponentType } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { AccountsPreview } from '@/components/modules/previews/accounts-preview'
import { AnomaliesPreview } from '@/components/modules/previews/anomalies-preview'
import { CreditPreview } from '@/components/modules/previews/credit-preview'
import { InvestigationsPreview } from '@/components/modules/previews/investigations-preview'
import { MonitoringPreview } from '@/components/modules/previews/monitoring-preview'
import { OffersPreview } from '@/components/modules/previews/offers-preview'
import { ReconciliationPreview } from '@/components/modules/previews/reconciliation-preview'
import { SimulatorPreview } from '@/components/modules/previews/simulator-preview'
import { useWorkspace } from '@/components/workspace/workspace-provider'
import { getModule, overviewModule } from '@/lib/modules'

const previews: Record<string, ComponentType> = {
  accounts: AccountsPreview,
  reconciliation: ReconciliationPreview,
  anomalies: AnomaliesPreview,
  investigations: InvestigationsPreview,
  simulator: SimulatorPreview,
  credit: CreditPreview,
  offers: OffersPreview,
  monitoring: MonitoringPreview,
}

const scopeNotes: Record<string, string> = {
  accounts: 'No bank connection, sync or statement import is active.',
  reconciliation: 'Matching and classification logic is illustrated, not executed.',
  anomalies: 'Detection rules are illustrated, not executed.',
  investigations: 'No AI agents are invoked; every step is an illustrative preview.',
  simulator: 'The projection uses one fixed scenario and is not financial advice.',
  credit: 'No credit bureau is contacted; the score history is synthetic sample data.',
  offers: 'Offers and cashback figures are synthetic and not issued by any card issuer.',
  monitoring: 'No alerts are delivered and no background monitoring runs.',
}

export function ModuleView({ slug }: { slug: string }) {
  const moduleInfo = getModule(slug) ?? overviewModule
  const { mode, setMode, switching } = useWorkspace()
  const Preview = previews[slug]
  const scopeNote = scopeNotes[slug] ?? 'No live processing runs in this prototype.'
  const phase = mode === 'demo' ? `Synthetic demo · ${moduleInfo.phase}` : 'Personal workspace · empty'

  return (
    <div className="flex flex-col gap-6 lg:gap-7">
      <header className="reveal flex flex-col gap-5 border-b border-ink/10 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="eyebrow text-ink/45">
            <span className="text-cobalt">{moduleInfo.index}</span> / {moduleInfo.name}
          </p>
          <h1 className="mt-3 text-3xl font-medium tracking-[-0.03em] text-balance text-ink sm:text-4xl">
            {moduleInfo.lead}{' '}
            <span className="font-serif font-normal italic tracking-[-0.01em] text-cobalt">
              {moduleInfo.accentWord}
            </span>
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-ink/60">{moduleInfo.description}</p>
        </div>
        <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-ink/12 bg-surface px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.13em] text-ink/55">
          <span className="size-1.5 rounded-full bg-cobalt" aria-hidden="true" />
          {phase}
        </span>
      </header>

      <div
        className="reveal grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5"
        style={{ animationDelay: '60ms' }}
      >
        <div className="lg:col-span-8">
          <div className="rounded-lg border border-ink/12 bg-surface p-5 sm:p-6">
            {mode === 'demo' && Preview ? (
              <Preview />
            ) : (
              <div className="flex flex-col items-start gap-4 py-6 sm:py-12">
                <span className="eyebrow text-ink/40">Personal workspace · empty</span>
                <h2 className="max-w-xl text-2xl font-medium tracking-[-0.02em] text-balance text-ink sm:text-3xl">
                  {moduleInfo.emptyTitle}
                </h2>
                <p className="max-w-xl text-sm leading-relaxed text-ink/60">{moduleInfo.emptyBody}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={switching}
                    onClick={() => setMode('demo')}
                    className="inline-flex items-center gap-2 rounded-md bg-cobalt px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-cobalt/90 disabled:cursor-wait disabled:opacity-65"
                  >
                    Explore demo workspace
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </button>
                  <span className="inline-flex items-center rounded-md border border-dashed border-ink/20 px-3.5 py-2 text-xs text-ink/45">
                    Connections and imports coming soon
                  </span>
                </div>
                <p className="mt-2 text-[11px] text-ink/40">
                  No synthetic records are ever placed in the personal workspace.
                </p>
              </div>
            )}
          </div>
        </div>

        <aside className="flex flex-col gap-4 lg:col-span-4">
          <div className="rounded-lg border border-dashed border-ink/20 p-5 sm:p-6">
            <p className="eyebrow text-ink/40">Planned capabilities</p>
            <ul className="mt-4 space-y-3">
              {moduleInfo.capabilities.map((capability) => (
                <li key={capability} className="flex items-start gap-3 text-[13px] leading-snug text-ink/70">
                  <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 bg-cobalt" />
                  {capability}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-ink/12 bg-surface p-5 sm:p-6">
            <p className="eyebrow text-ink/40">Prototype scope</p>
            <p className="mt-3 text-[13px] leading-relaxed text-ink/60">
              {mode === 'demo' ? `This is a synthetic illustration, not live financial activity. ${scopeNote}` : 'This personal workspace contains no synthetic financial data.'}
            </p>
            <Link
              href="/dashboard"
              className="mt-4 inline-flex items-center gap-1.5 rounded-sm text-xs font-medium text-ink transition-colors hover:text-cobalt"
            >
              Back to overview
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
