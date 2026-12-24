'use client'

import { useState } from 'react'
import { ArrowRight, ScanLine } from 'lucide-react'
import { dashboardAccounts, dashboardBalanceHistory, dashboardSummary, dashboardTransactions } from '../lib/dashboard-data'
import { formatCents } from '../lib/financial-calculations.mjs'
import Mark from './mark'

type DashboardTab = 'overview' | 'activity' | 'investigation'

const tabs: { id: DashboardTab; label: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', icon: '◉' },
  { id: 'activity', label: 'Activity', icon: '↕' },
  { id: 'investigation', label: 'Investigation', icon: '⌕' },
]

function balanceTrendPath(values: number[]) {
  const minimum = Math.min(...values)
  const maximum = Math.max(...values)
  const range = maximum - minimum || 1
  return values.map((value, index) => {
    const x = (index / Math.max(1, values.length - 1)) * 500
    const y = 63 - ((value - minimum) / range) * 48
    return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`
  }).join(' ')
}

const trendPath = balanceTrendPath(dashboardBalanceHistory)

export default function DashboardPreview() {
  const [tab, setTab] = useState<DashboardTab>('overview')
  const selectedIndex = tabs.findIndex((item) => item.id === tab)

  const moveTab = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown'
    const backward = event.key === 'ArrowLeft' || event.key === 'ArrowUp'
    if (!forward && !backward) return
    event.preventDefault()
    const nextIndex = (selectedIndex + (forward ? 1 : tabs.length - 1)) % tabs.length
    setTab(tabs[nextIndex].id)
    document.getElementById(`dashboard-tab-${tabs[nextIndex].id}`)?.focus()
  }

  return (
    <section className="v3-product-section v3-wrap" id="product">
      <div className="v3-product-heading"><div><div className="v3-label"><span>05</span>ONE PERSONAL FINANCE WORKSPACE</div><h2>One picture.<br /><em>Every part in context.</em></h2></div><p>A synthetic account preview brings assets, liabilities, activity, and a traceable finding together.</p></div>
      <div className="v3-dashboard">
        <div className="v3-dashboard-top"><div className="v3-window-dots"><i /><i /><i /></div><span>AFIP / PERSONAL WORKSPACE</span><span className="v3-demo-tag"><i /> SAMPLE DATA</span></div>
        <div className="v3-dashboard-layout">
          <aside className="v3-sidebar"><Mark /><span className="sidebar-caption">YOUR FINANCES</span>
            <nav className="v3-dashboard-tabs" aria-label="Dashboard preview views" role="tablist">
              {tabs.map(({ id, label, icon }) => <button type="button" role="tab" key={id} id={`dashboard-tab-${id}`} aria-controls={`dashboard-panel-${id}`} aria-selected={tab === id} tabIndex={tab === id ? 0 : -1} className={tab === id ? 'selected' : ''} onClick={() => setTab(id)} onKeyDown={moveTab}><span aria-hidden="true">{icon}</span>{label}</button>)}
            </nav>
            <div className="v3-sidebar-note"><span className="v3-avatar">JD</span><span>Jordan Davis<small>Sample profile</small></span></div>
          </aside>
          <div className="v3-dashboard-content">
            <div className="v3-dashboard-welcome"><div><span className="v3-dashboard-eyebrow">SAMPLE SNAPSHOT · NOVEMBER 2026</span><h3>{tab === 'overview' ? 'Good morning, Jordan' : tab === 'activity' ? 'Recent activity' : 'Open investigation'}</h3><p>{tab === 'overview' ? 'Assets and liabilities, shown separately.' : tab === 'activity' ? 'Sample transactions from this period.' : 'An evidence-backed difference, with no inferred cause.'}</p></div></div>
            <div role="tabpanel" id={`dashboard-panel-${tab}`} aria-labelledby={`dashboard-tab-${tab}`}>
              {tab === 'overview' && <>
                <div className="v3-balance-row">
                  <div className="v3-balance-card">
                    <span>NET FINANCIAL POSITION</span><b>{formatCents(dashboardSummary.netPositionCents)}</b>
                    <div className="v3-balance-foot"><span>Assets {formatCents(dashboardSummary.assetsCents)}</span><span>Liabilities {formatCents(dashboardSummary.liabilitiesCents)}</span></div>
                    <svg viewBox="0 0 500 74" preserveAspectRatio="none" role="img" aria-label={`Illustrative net position trend; current value ${formatCents(dashboardSummary.netPositionCents)}`}><path d={trendPath} fill="none" stroke="currentColor" strokeWidth="2" /></svg>
                  </div>
                  <button className="v3-attention-card" type="button" onClick={() => setTab('investigation')}><span className="attention-label"><ScanLine size={13} /> NEEDS A CLOSER LOOK</span><b>One open<br />investigation</b><span>A sample refund amount doesn&apos;t yet reconcile.</span><strong>Review finding <ArrowRight size={13} /></strong></button>
                </div>
                <div className="v3-account-summary"><div className="v3-summary-heading">SAMPLE ACCOUNTS <span>{dashboardAccounts.length}</span></div>
                  {dashboardAccounts.map((account) => <div className="v3-account-row" key={account.name}><span className={`account-badge${account.kind === 'liability' ? ' card' : account.name === 'Savings' ? ' savings' : ''}`}>{account.marker}</span><span>{account.name}<small>{account.kind === 'liability' ? 'LIABILITY · AMOUNT OWED' : 'ASSET'} · {account.institution} ···· {account.lastFour}</small></span><b>{account.kind === 'liability' ? `−${formatCents(account.balanceCents)}` : formatCents(account.balanceCents)}</b></div>)}
                </div>
              </>}
              {tab === 'activity' && <div className="v3-activity-list"><div className="v3-summary-heading">SAMPLE TRANSACTIONS <span>{dashboardTransactions.length}</span></div>{dashboardTransactions.map((transaction) => <div className="v3-activity-row" key={transaction.merchant}><span className="activity-initial">{transaction.merchant[0]}</span><span>{transaction.merchant}<small>{transaction.context}</small></span><span className={transaction.state === 'Review' ? 'activity-review' : 'activity-matched'}>{transaction.state}</span><b>{formatCents(transaction.amountCents)}</b></div>)}</div>}
              {tab === 'investigation' && <div className="v3-dashboard-investigation"><div className="investigation-eyebrow"><span>OPEN · SAMPLE</span><span>REFUND-014</span></div><h4>Refund amount differs from expected</h4><div className="v3-dashboard-amounts"><div><small>Expected</small><b>{formatCents(30_000)}</b></div><div><small>Received</small><b>{formatCents(18_000)}</b></div><div><small>Unresolved</small><b>{formatCents(12_000)}</b></div></div><p>One credit matched the sample statement. The remaining amount has no matched transaction here. Cause not established.</p></div>}
            </div>
            <div className="v3-dashboard-foot"><span><i /> SAMPLE DATA · NO LIVE BANK CONNECTION</span><span>NET POSITION = ASSETS − LIABILITIES</span></div>
          </div>
        </div>
      </div>
      <div className="v3-product-story"><span className="story-marker"><span className="v3-mark"><i /><i /><i /></span></span><div><span>NOT JUST A PRETTIER BALANCE</span><h3>Context is the product.</h3><p>A balance tells you where you are. Reconciled activity helps show what changed, what matches, and what still needs an explanation—without pretending the unknown is known.</p></div><a href="#investigation">See how it works <ArrowRight size={14} /></a></div>
    </section>
  )
}
