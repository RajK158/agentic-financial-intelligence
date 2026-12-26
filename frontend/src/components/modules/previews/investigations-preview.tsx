'use client'

import { useState } from 'react'
import { CaseDossier, CaseStatusChip, CaseTimeline } from '@/components/investigation/case-parts'
import { cases } from '@/lib/finance/demo-data'
import { cn } from '@/lib/utils'

export function InvestigationsPreview() {
  const [activeId, setActiveId] = useState(cases[0].id)
  const investigation = cases.find((item) => item.id === activeId) ?? cases[0]
  const agentCount = new Set(investigation.steps.map((step) => step.agent)).size

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="eyebrow text-ink/40">Illustrative cases</p>
        <div
          role="group"
          aria-label="Choose an illustrative investigation"
          className="mt-3 grid gap-2 sm:grid-cols-3"
        >
          {cases.map((item) => {
            const active = item.id === activeId
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveId(item.id)}
                className={cn(
                  'rounded-md border p-3 text-left transition-colors',
                  active
                    ? 'border-cobalt/40 bg-cobalt/[0.05]'
                    : 'border-ink/10 bg-paper/60 hover:border-ink/20',
                )}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="tnum text-[10px] font-medium tracking-[0.1em] text-ink/45">
                    {item.id}
                  </span>
                  <span className="tnum text-[10px] uppercase tracking-[0.1em] text-ink/40">
                    {item.amountLabel}
                  </span>
                </span>
                <span className="mt-1.5 block text-[13px] font-medium text-ink">{item.title}</span>
                <span className="mt-0.5 block truncate text-[11px] text-ink/50">{item.subject}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="rounded-lg border border-ink/10 bg-paper/50 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
          <span className="tnum rounded border border-ink/12 bg-surface px-1.5 py-0.5 text-[10px] font-medium tracking-[0.08em] text-ink/55">
            {investigation.id}
          </span>
          <h3 className="text-[15px] font-medium tracking-[-0.01em] text-ink">{investigation.title}</h3>
          <span className="text-xs text-ink/45">· {investigation.subject}</span>
          <CaseStatusChip status={investigation.status} />
        </div>
        <p className="mt-1.5 text-[11px] text-ink/40">
          Opened {investigation.opened} · {agentCount} specialized agents · {investigation.steps.length}{' '}
          timeline entries
        </p>

        <div className="mt-5 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,14rem)]">
          <CaseTimeline investigation={investigation} />
          <div className="border-t border-ink/10 pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
            <CaseDossier investigation={investigation} />
          </div>
        </div>
      </div>

      <p className="border-t border-ink/10 pt-4 text-[11px] leading-relaxed text-ink/45">
        Illustrative previews: agent names, steps and timestamps are invented to show the intended experience.
        No agents are invoked and no analysis runs in this prototype.
      </p>
    </div>
  )
}
