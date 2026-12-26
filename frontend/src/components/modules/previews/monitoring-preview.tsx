import { bills, monitoringFeed } from '@/lib/finance/demo-data'
import { formatCurrency } from '@/lib/finance/format'
import { cn } from '@/lib/utils'

const eventDot: Record<'ok' | 'info' | 'signal', string> = {
  ok: 'bg-cobalt',
  info: 'bg-ink/30',
  signal: 'bg-signal',
}

export function MonitoringPreview() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-7 lg:grid-cols-2">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-[15px] font-medium text-ink">Upcoming bills</h3>
            <p className="text-[11px] text-ink/45">Next 21 days</p>
          </div>
          <ul className="mt-3 divide-y divide-ink/8 border-y border-ink/10">
            {bills.map((bill) => {
              const [day, month] = bill.due.split(' ')
              return (
                <li
                  key={bill.id}
                  className="grid grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-3 py-3"
                >
                  <span className="flex h-10 flex-col items-center justify-center rounded-md border border-ink/10 bg-paper">
                    <span className="tnum text-[13px] font-medium leading-none text-ink">{day}</span>
                    <span className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.12em] text-ink/45">
                      {month}
                    </span>
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-medium text-ink">{bill.name}</span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-ink/45">
                      {bill.dueSub} · {bill.account}
                    </span>
                  </span>
                  <span className="tnum whitespace-nowrap text-right text-[13px] font-medium text-ink">
                    {formatCurrency(bill.amount, { cents: true })}
                    {bill.amountNote ? (
                      <span className="ml-1 text-[10px] font-normal uppercase tracking-[0.08em] text-ink/40">
                        {bill.amountNote}
                      </span>
                    ) : null}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-[15px] font-medium text-ink">Monitoring activity</h3>
            <p className="text-[11px] text-ink/45">Illustrative feed</p>
          </div>
          <ol className="relative mt-3 space-y-4 border-l border-ink/12 pl-5">
            {monitoringFeed.map((event) => (
              <li key={event.id} className="relative">
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute -left-6 top-1.5 size-2 rounded-full ring-4 ring-surface',
                    eventDot[event.tone],
                  )}
                />
                <p className="text-[13px] leading-snug text-ink/75">{event.label}</p>
                <p className="tnum mt-1 text-[10px] uppercase tracking-[0.1em] text-ink/40">
                  {event.time}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <p className="border-t border-ink/10 pt-4 text-[11px] leading-relaxed text-ink/45">
        Bills are projected from scheduled payments in the synthetic ledger. Notifications are illustrative;
        nothing is delivered and no background monitoring runs in this prototype.
      </p>
    </div>
  )
}
