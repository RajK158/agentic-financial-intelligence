import { FileUp } from 'lucide-react'
import { accounts, assetsTotal, liabilitiesTotal } from '@/lib/finance/demo-data'
import { formatCurrency, formatPercent, fromCents, toCents } from '@/lib/finance/format'
import type { Account } from '@/lib/finance/types'

const assetAccounts = accounts.filter((account) => account.side === 'asset')
const liabilityAccounts = accounts.filter((account) => account.side === 'liability')

function AccountRow({ account }: { account: Account }) {
  const owes = account.side === 'liability'
  return (
    <li className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-3 py-3.5 sm:grid-cols-[2.5rem_minmax(0,1fr)_minmax(0,8.5rem)_auto]">
      <span className="flex size-9 items-center justify-center rounded-md border border-ink/10 bg-paper text-[10px] font-semibold tracking-[0.06em] text-ink/55">
        {account.monogram}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[13px] font-medium text-ink">{account.name}</span>
        <span className="mt-0.5 block truncate text-[11px] text-ink/45">
          {account.institution} · •• {account.mask} · {account.detail}
        </span>
      </span>
      <span className="hidden items-center gap-1.5 text-[11px] text-ink/45 sm:flex">
        <span className="size-1.5 rounded-full bg-cobalt" aria-hidden="true" />
        {account.syncLabel}
      </span>
      <span className="text-right">
        <span className="tnum block whitespace-nowrap text-[13px] font-medium text-ink">
          {formatCurrency(owes ? -account.balance : account.balance, { cents: true })}
        </span>
        {account.kind === 'credit' && account.limit ? (
          <span className="tnum mt-0.5 block whitespace-nowrap text-[10px] text-ink/40">
            {formatPercent(account.balance / account.limit)} of {formatCurrency(account.limit)} limit
          </span>
        ) : null}
        {account.kind === 'loan' ? (
          <span className="tnum mt-0.5 block whitespace-nowrap text-[10px] text-ink/40">
            {account.apr}% APR · {formatCurrency(account.minPayment ?? 0, { cents: true })} / mo
          </span>
        ) : null}
      </span>
    </li>
  )
}

export function AccountsPreview() {
  const groups = [
    { title: 'Assets', items: assetAccounts, total: assetsTotal, sign: 1 },
    { title: 'Liabilities', items: liabilityAccounts, total: liabilitiesTotal, sign: -1 },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="eyebrow text-ink/40">Synthetic connections</p>
        <dl className="mt-3 grid grid-cols-1 gap-px overflow-hidden rounded-md border border-ink/10 bg-ink/10 sm:grid-cols-3">
          <div className="bg-surface px-4 py-3.5">
            <dt className="eyebrow text-ink/40">Assets</dt>
            <dd className="tnum mt-1.5 text-lg font-medium tracking-[-0.02em] text-ink">
              {formatCurrency(assetsTotal, { cents: true })}
            </dd>
          </div>
          <div className="bg-surface px-4 py-3.5">
            <dt className="eyebrow text-ink/40">Liabilities</dt>
            <dd className="tnum mt-1.5 text-lg font-medium tracking-[-0.02em] text-ink">
              {formatCurrency(-liabilitiesTotal, { cents: true })}
            </dd>
          </div>
          <div className="bg-surface px-4 py-3.5">
            <dt className="eyebrow text-ink/40">Net position</dt>
            <dd className="tnum mt-1.5 text-lg font-medium tracking-[-0.02em] text-cobalt">
              {formatCurrency(fromCents(toCents(assetsTotal) - toCents(liabilitiesTotal)), { cents: true })}
            </dd>
          </div>
        </dl>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/12 bg-paper px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.1em] text-ink/55">
            <span className="size-1.5 rounded-full bg-cobalt" aria-hidden="true" />
            {accounts.length} accounts · simulated sync
          </span>
          <span
            title="Statement imports are not enabled in this prototype"
            className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border border-dashed border-ink/20 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.1em] text-ink/40"
          >
            <FileUp className="size-3" aria-hidden="true" />
            Import CSV / OFX · next phase
          </span>
        </div>
      </div>

      {groups.map((group) => (
        <div key={group.title}>
          <div className="flex items-baseline justify-between gap-3 border-b border-ink/12 pb-2">
            <h3 className="eyebrow text-ink/45">
              {group.title} <span className="font-normal text-ink/30">· {group.items.length} accounts</span>
            </h3>
            <span className="tnum text-[13px] font-medium text-ink">
              {formatCurrency(group.sign * group.total, { cents: true })}
            </span>
          </div>
          <ul className="divide-y divide-ink/8">
            {group.items.map((account) => (
              <AccountRow key={account.id} account={account} />
            ))}
          </ul>
        </div>
      ))}

      <p className="border-t border-ink/10 pt-4 text-[11px] leading-relaxed text-ink/45">
        Institutions, account numbers and sync times are fictional. Read-only connections and statement
        imports are not active in this prototype.
      </p>
    </div>
  )
}
