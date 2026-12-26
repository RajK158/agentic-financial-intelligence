import { accounts, offers, rewardsTracked } from '@/lib/finance/demo-data'
import { formatCurrency } from '@/lib/finance/format'

const cardCount = accounts.filter((account) => account.kind === 'credit').length

export function OffersPreview() {
  const stats = [
    { label: 'Tracked cashback', value: formatCurrency(rewardsTracked, { cents: true }), note: 'This year · synthetic' },
    { label: 'Offers matched', value: String(offers.length), note: 'Across your spending mix' },
    { label: 'Cards compared', value: String(cardCount), note: 'Halcyon and Alder' },
  ]

  return (
    <div className="flex flex-col gap-5">
      <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-md border border-ink/10 bg-ink/10 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-surface px-4 py-3.5">
            <dt className="eyebrow text-ink/40">{stat.label}</dt>
            <dd className="tnum mt-1.5 text-2xl font-medium tracking-[-0.03em] text-ink">{stat.value}</dd>
            <dd className="mt-0.5 text-[11px] text-ink/45">{stat.note}</dd>
          </div>
        ))}
      </dl>

      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-[15px] font-medium text-ink">Reward opportunities</h3>
          <p className="text-[11px] text-ink/45">Estimates based on 12-month average spend</p>
        </div>
        <ul className="mt-3 divide-y divide-ink/8 border-y border-ink/10">
          {offers.map((offer) => (
            <li
              key={offer.id}
              className="grid gap-3 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-5"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                  <p className="text-[14px] font-medium text-ink">{offer.title}</p>
                  <span className="rounded-full border border-ink/12 bg-paper px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.1em] text-ink/50">
                    {offer.tag}
                  </span>
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-ink/60">{offer.detail}</p>
                <p className="mt-1.5 text-[11px] text-ink/45">{offer.card}</p>
              </div>
              <div className="sm:text-right">
                <p className="tnum text-lg font-medium tracking-[-0.02em] text-cobalt">{offer.estimate}</p>
                <p className="mt-0.5 text-[10px] uppercase tracking-[0.1em] text-ink/40">Estimated</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-[11px] leading-relaxed text-ink/45">
        Offers, rates and cashback totals are synthetic and are not provided by any card issuer. Estimates
        apply the offer rate to your 12-month average spend in each category. No offers are activated from
        this screen.
      </p>
    </div>
  )
}
