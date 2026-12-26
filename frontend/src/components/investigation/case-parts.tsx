import { FileText } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { InvestigationCase } from '@/lib/finance/types'

const stepTone: Record<'cobalt' | 'ink' | 'signal', string> = {
  cobalt: 'bg-cobalt',
  ink: 'bg-ink',
  signal: 'bg-signal',
}

const statusTone: Record<InvestigationCase['status'], string> = {
  Active: 'border-cobalt/25 bg-cobalt/10 text-cobalt',
  'Needs your input': 'border-signal/25 bg-signal/10 text-signal',
  Resolved: 'border-ink/15 bg-paper text-ink/60',
}

export function CaseStatusChip({ status }: { status: InvestigationCase['status'] }) {
  return (
    <span
      className={cn(
        'inline-flex whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em]',
        statusTone[status],
      )}
    >
      {status}
    </span>
  )
}

export function CaseTimeline({
  investigation,
  ringClassName = 'ring-surface',
}: {
  investigation: InvestigationCase
  ringClassName?: string
}) {
  return (
    <ol className="relative mt-4 space-y-4 border-l border-ink/12 pl-5">
      {investigation.steps.map((step, index) => (
        <li key={`${investigation.id}-${index}`} className="relative">
          <span
            aria-hidden="true"
            className={cn(
              'absolute -left-6 top-1.5 size-2 rounded-full ring-4',
              ringClassName,
              stepTone[step.tone],
            )}
          />
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
            <p className="text-xs font-medium text-ink">{step.agent}</p>
            <p className="tnum text-[10px] uppercase tracking-[0.12em] text-ink/40">{step.time}</p>
          </div>
          <p className="mt-1 text-[13px] leading-relaxed text-ink/65 text-pretty">{step.detail}</p>
        </li>
      ))}
    </ol>
  )
}

export function CaseDossier({ investigation }: { investigation: InvestigationCase }) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="eyebrow text-ink/40">Working finding</p>
        <p className="mt-2 font-serif text-[19px] italic leading-snug text-ink text-pretty">
          {investigation.finding}
        </p>
      </div>
      <div>
        <p className="eyebrow text-ink/40">Open question</p>
        <p className="mt-1.5 text-[13px] leading-relaxed text-ink/65">{investigation.openQuestion}</p>
      </div>
      <div>
        <p className="eyebrow text-ink/40">Evidence</p>
        <ul className="mt-2 space-y-1.5">
          {investigation.evidence.map((item) => (
            <li key={item} className="flex items-start gap-2 text-xs leading-snug text-ink/65">
              <FileText className="mt-0.5 size-3.5 shrink-0 text-ink/35" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
