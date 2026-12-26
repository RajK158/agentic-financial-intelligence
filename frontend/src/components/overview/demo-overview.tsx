'use client'

import { useState, type CSSProperties } from 'react'
import { ActivityPanel } from '@/components/overview/activity-panel'
import { AttentionPanel } from '@/components/overview/attention-panel'
import { CashFlowPanel } from '@/components/overview/cash-flow-panel'
import { IntelligenceBriefing } from '@/components/overview/intelligence-briefing'
import { LedgerIntegrityPanel } from '@/components/overview/ledger-integrity-panel'
import { MonitoringPanel } from '@/components/overview/monitoring-panel'
import { ObservationsBand } from '@/components/overview/observations-band'
import { PositionPanel } from '@/components/overview/position-panel'
import { SpendingPanel } from '@/components/overview/spending-panel'
import { PeriodSelector } from '@/components/workspace/period-selector'
import { anomalies, asOfShort } from '@/lib/finance/demo-data'

const delay = (ms: number) => ({ animationDelay: `${ms}ms` }) as CSSProperties

export function DemoOverview() {
  const [activeSignalId, setActiveSignalId] = useState(anomalies[0].id)

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <header className="reveal">
        <div className="flex flex-col gap-3.5 border-b border-ink/10 pb-4 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
          <div className="max-w-2xl">
            <p className="eyebrow text-ink/65">
              <span className="text-cobalt">01</span> / Intelligence overview
            </p>
            <h1 className="mt-2 text-[2rem] font-medium leading-[1.05] tracking-[-0.035em] text-balance text-ink sm:text-[2.35rem]">
              Financial{' '}
              <span className="font-serif font-normal italic tracking-[-0.01em] text-cobalt">
                intelligence
              </span>
            </h1>
            <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-ink/70">
              What changed in this synthetic snapshot, what remains unresolved, and an illustrative agent trail.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-1.5 lg:items-end">
            <PeriodSelector />
            <p className="text-[11px] text-ink/65">Synthetic ledger · as of {asOfShort}</p>
          </div>
        </div>
      </header>

      <section
        aria-label="Intelligence brief and attention queue"
        className="reveal grid gap-4 xl:grid-cols-12 xl:gap-5"
        style={delay(40)}
      >
        <IntelligenceBriefing
          activeId={activeSignalId}
          onSelect={setActiveSignalId}
          className="xl:col-span-8"
        />
        <AttentionPanel
          activeId={activeSignalId}
          onSelect={setActiveSignalId}
          className="xl:col-span-4"
        />
      </section>

      <section
        aria-label="Position, ledger integrity and cash flow"
        className="reveal grid gap-4 md:grid-cols-2 xl:grid-cols-12 xl:gap-5"
        style={delay(100)}
      >
        <PositionPanel className="xl:col-span-5" />
        <LedgerIntegrityPanel className="xl:col-span-3" />
        <CashFlowPanel className="md:col-span-2 xl:col-span-4" />
      </section>

      <section
        aria-label="Spending, activity and monitoring"
        className="reveal grid gap-4 md:grid-cols-2 xl:grid-cols-12 xl:gap-5"
        style={delay(160)}
      >
        <SpendingPanel className="xl:col-span-4" />
        <ActivityPanel className="xl:col-span-5" />
        <MonitoringPanel className="md:col-span-2 xl:col-span-3" />
      </section>

      <ObservationsBand />
    </div>
  )
}
