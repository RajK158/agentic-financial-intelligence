import { anomalies } from '@/lib/finance/demo-data'
import type { Severity } from '@/lib/finance/types'
import { cn } from '@/lib/utils'

const severityStyle: Record<Severity, { dot: string; label: string }> = {
  high: { dot: 'bg-signal', label: 'High' },
  medium: { dot: 'bg-signal/60', label: 'Medium' },
  low: { dot: 'bg-ink/30', label: 'Low' },
}

const statusStyle: Record<string, string> = {
  'In investigation': 'border-cobalt/25 bg-cobalt/10 text-cobalt',
  Open: 'border-signal/20 bg-signal/[0.07] text-signal',
  Watching: 'border-ink/15 bg-paper text-ink/55',
}

export function AnomaliesPreview() {
  const high = anomalies.filter((anomaly) => anomaly.severity === 'high').length
  const medium = anomalies.filter((anomaly) => anomaly.severity === 'medium').length
  const low = anomalies.filter((anomaly) => anomaly.severity === 'low').length

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow text-ink/40">Anomaly register</p>
          <h3 className="mt-2 text-lg font-medium tracking-[-0.02em] text-ink">
            {anomalies.length} signals open for review
          </h3>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-ink/55">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-signal" aria-hidden="true" />
            {high} high
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-signal/60" aria-hidden="true" />
            {medium} medium
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-ink/30" aria-hidden="true" />
            {low} low
          </span>
        </div>
      </div>

      <ul className="divide-y divide-ink/8 border-y border-ink/10">
        {anomalies.map((anomaly) => {
          const severity = severityStyle[anomaly.severity]
          return (
            <li
              key={anomaly.id}
              className="grid gap-3 py-4 sm:grid-cols-[5.5rem_minmax(0,1fr)_auto] sm:gap-4"
            >
              <div className="flex items-center gap-2 sm:flex-col sm:items-start sm:gap-1.5">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-ink/60">
                  <span aria-hidden="true" className={cn('size-2 rounded-full', severity.dot)} />
                  {severity.label}
                </span>
                <span className="tnum text-[10px] uppercase tracking-[0.1em] text-ink/35">
                  {anomaly.id}
                </span>
              </div>

              <div className="min-w-0">
                <p className="text-[14px] font-medium text-ink">
                  {anomaly.title} <span className="font-normal text-ink/45">· {anomaly.subject}</span>
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-ink/60">{anomaly.detail}</p>
                <p className="mt-2 flex items-start gap-2 text-[11px] leading-relaxed text-ink/45">
                  <span className="eyebrow mt-px shrink-0 text-ink/35">Evidence</span>
                  <span>{anomaly.evidence}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 sm:flex-col sm:items-end sm:gap-1.5">
                <span className="tnum text-[13px] font-medium text-ink">{anomaly.amountLabel}</span>
                <span
                  className={cn(
                    'inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em]',
                    statusStyle[anomaly.status] ?? 'border-ink/15 bg-paper text-ink/55',
                  )}
                >
                  {anomaly.status}
                </span>
                <span className="tnum text-[10px] uppercase tracking-[0.08em] text-ink/40">
                  Detected {anomaly.detected}
                </span>
              </div>
            </li>
          )
        })}
      </ul>

      <p className="text-[11px] leading-relaxed text-ink/45">
        Signals are illustrative and derived from synthetic transactions. Detection rules are not executed in
        this prototype.
      </p>
    </div>
  )
}
