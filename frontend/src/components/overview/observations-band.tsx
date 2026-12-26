'use client'

import { ChevronDown } from 'lucide-react'
import { getObservations } from '@/lib/finance/selectors'

export function ObservationsBand() {
  const observations = getObservations()

  return (
    <section
      aria-labelledby="observations-heading"
      className="reveal"
      style={{ animationDelay: '220ms' }}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <div>
          <p className="eyebrow text-ink/65">Computed signals</p>
          <h2 id="observations-heading" className="mt-1 text-[15px] font-medium text-ink">
            What the numbers say
          </h2>
        </div>
        <p className="text-[11px] text-ink/65">Full-year ledger · illustrative analysis</p>
      </div>
      <ol className="mt-2.5 grid gap-px overflow-hidden rounded-xl border border-ink/12 bg-ink/10 sm:grid-cols-2 xl:grid-cols-4">
        {observations.map((observation) => (
          <li key={observation.kicker} className="flex min-w-0 flex-col gap-1.5 bg-surface p-4">
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="size-1.5 bg-cobalt" />
              <span className="eyebrow text-ink/65">{observation.kicker}</span>
            </span>
            <p className="text-[13px] leading-relaxed text-ink/85 text-pretty">{observation.text}</p>
          </li>
        ))}
      </ol>
      <details className="group mt-2.5">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-sm py-0.5 text-[11px] font-medium text-ink/65 transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
          <ChevronDown
            className="size-3.5 transition-transform group-open:rotate-180"
            aria-hidden="true"
          />
          How these are computed
        </summary>
        <dl className="mt-2 grid gap-x-6 gap-y-1.5 rounded-xl border border-ink/12 bg-surface px-4 py-3 sm:grid-cols-2">
          {observations.map((observation) => (
            <div key={observation.kicker} className="flex gap-2 text-[11px] leading-snug">
              <dt className="shrink-0 font-medium text-ink/80">{observation.kicker}</dt>
              <dd className="text-ink/65">{observation.basis}</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  )
}
