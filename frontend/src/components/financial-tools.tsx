'use client'

import { useState } from 'react'
import { Activity, CalendarClock, CircleHelp, Clock3, Sparkles, WalletCards } from 'lucide-react'
import {
  calculateCashback,
  calculateCreditUtilization,
  formatCents,
  parseNonNegativeMoney,
  projectCashFlow,
} from '../lib/financial-calculations.mjs'

function parseRate(value: string): number | null {
  if (value.trim() === '') return null
  const rate = Number(value)
  return Number.isFinite(rate) && rate >= 0 && rate <= 10 ? rate : null
}

export default function FinancialTools() {
  const [income, setIncome] = useState(5200)
  const [expenses, setExpenses] = useState(3600)
  const [months, setMonths] = useState(6)
  const [balanceInput, setBalanceInput] = useState('1680')
  const [limitInput, setLimitInput] = useState('6000')
  const [eligibleInput, setEligibleInput] = useState('850')
  const [baseRateInput, setBaseRateInput] = useState('1')

  const incomeCents = income * 100
  const expenseCents = expenses * 100
  const surplusCents = incomeCents - expenseCents
  const projectedCents = projectCashFlow(incomeCents, expenseCents, months, 240_000)
  const balanceCents = parseNonNegativeMoney(balanceInput)
  const limitCents = parseNonNegativeMoney(limitInput)
  const utilization = balanceCents !== null && limitCents !== null
    ? calculateCreditUtilization(balanceCents, limitCents)
    : null
  const eligibleCents = parseNonNegativeMoney(eligibleInput)
  const baseRate = parseRate(baseRateInput)
  const baseCashbackCents = eligibleCents !== null && baseRate !== null
    ? calculateCashback(eligibleCents, baseRate)
    : null
  const alternateCashbackCents = eligibleCents === null ? null : calculateCashback(eligibleCents, 1.5)
  const monthWord = months === 1 ? 'month' : 'months'

  return (
    <section className="v3-simulators" id="tools">
      <div className="v3-wrap v3-sim-inner">
        <div className="v3-sim-heading">
          <div className="v3-label"><span>04</span>PERSONAL FINANCE, MADE TANGIBLE</div>
          <h2>Change an input.<br /><em>See the math.</em></h2>
          <p>Transparent examples with synthetic values. Adjust the controls to explore the calculations.</p>
        </div>
        <div className="v3-tool-grid">
          <article className="v3-tool-card v3-cashflow-card">
            <div className="v3-tool-head"><span className="tool-icon"><Activity size={17} /></span><span className="v3-tool-type">SCENARIO SIMULATOR</span><span className="v3-tool-sample">SAMPLE</span></div>
            <h3>Cash-flow outlook</h3>
            <p>Change monthly income, spending, and the period to see a simple running-balance estimate.</p>
            <div className="v3-range-field"><label htmlFor="sim-income">Monthly income <b>{formatCents(incomeCents)}</b></label><input id="sim-income" type="range" min="2000" max="10000" step="100" value={income} onChange={(event) => setIncome(Number(event.target.value))} /></div>
            <div className="v3-range-field"><label htmlFor="sim-expenses">Monthly expenses <b>{formatCents(expenseCents)}</b></label><input id="sim-expenses" type="range" min="1200" max="8000" step="100" value={expenses} onChange={(event) => setExpenses(Number(event.target.value))} /></div>
            <div className="v3-range-field"><label htmlFor="sim-months">Projection period <b>{months} {monthWord}</b></label><input id="sim-months" type="range" min="1" max="12" step="1" value={months} onChange={(event) => setMonths(Number(event.target.value))} /></div>
            <div className="v3-cash-result"><span>Illustrative ending balance<small>Starting balance {formatCents(240_000)} + monthly net × {months}</small></span><b className={projectedCents !== null && projectedCents < 0 ? 'negative' : ''}>{projectedCents === null ? '—' : formatCents(projectedCents)}</b></div>
            <div className="v3-sim-formula">{formatCents(incomeCents)} income − {formatCents(expenseCents)} expenses = {formatCents(surplusCents)} monthly net</div>
          </article>

          <article className="v3-tool-card">
            <div className="v3-tool-head"><span className="tool-icon"><WalletCards size={17} /></span><span className="v3-tool-type">CREDIT UTILIZATION</span><span className="v3-tool-sample">SAMPLE</span></div>
            <h3>Put a percentage in context</h3><p>Adjust a card balance and its limit. This is arithmetic, not a credit score.</p>
            <label className="v3-number-field">Card balance<input type="number" min="0" step="0.01" value={balanceInput} onChange={(event) => setBalanceInput(event.target.value)} aria-label="Credit card balance in dollars" aria-describedby="utilization-help" /></label>
            <label className="v3-number-field">Credit limit<input type="number" min="0" step="0.01" value={limitInput} onChange={(event) => setLimitInput(event.target.value)} aria-label="Credit limit in dollars" aria-describedby="utilization-help" /></label>
            <div className="v3-util-result" aria-live="polite">
              <div><b>{utilization === null ? '—' : utilization.toFixed(1)}<small>{utilization === null ? '' : '%'}</small></b><span>balance divided by limit</span></div>
              <div className={`v3-util-meter${utilization !== null && utilization > 100 ? ' over-limit' : ''}`} role="progressbar" aria-label="Credit utilization" aria-valuemin={0} aria-valuemax={100} aria-valuenow={utilization === null ? 0 : Math.min(utilization, 100)} aria-valuetext={utilization === null ? 'Unavailable; enter a valid balance and a limit above zero' : `${utilization.toFixed(1)} percent${utilization > 100 ? ', above the credit limit' : ''}`}><span style={{ width: `${utilization === null ? 0 : Math.min(utilization, 100)}%` }} /></div>
              <small id="utilization-help">{utilization === null ? 'Enter a non-negative balance and a credit limit above $0.00.' : `${formatCents(balanceCents ?? 0)} ÷ ${formatCents(limitCents ?? 0)}${utilization > 100 ? ' · above limit' : ''}`}</small>
            </div>
          </article>

          <article className="v3-tool-card">
            <div className="v3-tool-head"><span className="tool-icon"><Sparkles size={17} /></span><span className="v3-tool-type">CASHBACK COMPARISON</span><span className="v3-tool-sample">ILLUSTRATIVE RATES</span></div>
            <h3>Compare a hypothetical return</h3><p>Estimates from eligible spend at the illustrative rates below. Terms and exclusions aren&apos;t modeled.</p>
            <label className="v3-number-field">Eligible monthly spend<input type="number" min="0" step="0.01" value={eligibleInput} onChange={(event) => setEligibleInput(event.target.value)} aria-label="Eligible monthly spend in dollars" aria-describedby="cashback-help" /></label>
            <label className="v3-number-field">Example card rate<input type="number" min="0" max="10" step="0.25" value={baseRateInput} onChange={(event) => setBaseRateInput(event.target.value)} aria-label="Example cashback rate percent" aria-describedby="cashback-help" /></label>
            <div className="v3-cashback-rows" aria-live="polite">
              <div><span>Card A · {baseRate === null ? '—' : `${baseRate}% illustrative`}</span><b>{baseCashbackCents === null ? '—' : formatCents(baseCashbackCents)}</b></div>
              <div><span>Card B · 1.5% illustrative</span><b>{alternateCashbackCents === null ? '—' : formatCents(alternateCashbackCents)}</b></div>
              <small id="cashback-help">{eligibleCents === null ? 'Enter non-negative eligible spend.' : baseRate === null ? 'Enter a rate from 0% to 10%.' : 'Estimated monthly cashback; actual eligibility varies.'}</small>
            </div>
          </article>

          <article className="v3-tool-card v3-reminder-card">
            <div className="v3-tool-head"><span className="tool-icon"><CalendarClock size={17} /></span><span className="v3-tool-type">PAYMENT REMINDER PREVIEW</span><span className="v3-tool-sample">LOCAL PREVIEW</span></div>
            <h3>A reminder, not a payment</h3><p>Preview a sample card reminder. Nothing is sent, scheduled, or paid.</p>
            <div className="v3-reminder-preview"><span className="reminder-calendar"><CalendarClock size={17} /></span><span><b>Card payment due</b><small>Vista Card · sample account</small></span><span className="reminder-date">NOV 27</span></div>
            <div className="v3-reminder-context"><Clock3 size={14} /> Sample reminder · due in 3 days</div><div className="v3-reminder-footer"><span>NO NOTIFICATION SENT</span><span>NO PAYMENT INITIATED</span></div>
          </article>
        </div>
        <p className="v3-sim-disclaimer"><CircleHelp size={14} /> Values are illustrative. These tools are not financial, credit, or tax advice.</p>
      </div>
    </section>
  )
}
