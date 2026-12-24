'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BadgeCheck, CalendarClock, Check, ChevronDown, CircleHelp, Clock3, FileSearch, Fingerprint, GitBranch, Layers3, LockKeyhole, Menu, Network, Pause, Play, ScanLine, ShieldCheck, Sparkles, WalletCards, X } from 'lucide-react'

const stages = [
  { name: 'Ingest', title: 'Bring the records together.', detail: 'Synthetic bank activity and a statement enter the same investigation as separate, traceable sources.', source: 'PLAID SANDBOX + STATEMENT', icon: WalletCards },
  { name: 'Normalize', title: 'Give every record a common shape.', detail: 'Dates, descriptions, amounts, and account references are mapped into one canonical transaction format.', source: 'CANONICAL TRANSACTION SCHEMA', icon: Layers3 },
  { name: 'Reconcile', title: 'Match amounts with deterministic rules.', detail: 'A transparent comparison finds the $180 credit against the $300 reference. The remaining $120 stays unresolved.', source: 'EXACT AMOUNT + REFERENCE MATCH', icon: Activity },
  { name: 'Detect', title: 'Flag what does not line up.', detail: 'A difference is raised for review. The signal describes a mismatch—not its cause.', source: 'DISCREPANCY SIGNAL · $120', icon: ScanLine },
  { name: 'Investigate', title: 'Let a bounded agent gather context.', detail: 'LangGraph coordinates a proposed workflow using only explicitly allowed, read-only MCP tools.', source: 'LANGGRAPH · RESTRICTED MCP', icon: Network },
  { name: 'Verify', title: 'Check the result outside the model.', detail: 'Independent arithmetic confirms $300 − $180 = $120. No cause is inferred and no dispute is filed.', source: 'DETERMINISTIC CHECK · VERIFIED', icon: BadgeCheck },
]

const runSteps = [
  { label: 'Synthetic records received', log: '2 sources attached · 1 expected refund · 1 observed credit' },
  { label: 'Transactions normalized', log: 'Currency: USD · date and amount fields standardized' },
  { label: 'Ledger comparison complete', log: 'Expected $300.00 − observed $180.00 = $120.00 unresolved' },
  { label: 'Evidence references linked', log: 'Matched credit linked to synthetic statement row S-014' },
  { label: 'Independent check passed', log: 'Arithmetic verified · cause unknown · action not taken' },
]

function Mark({ inverse = false }: { inverse?: boolean }) {
  return <a href="#top" className={`v3-brand${inverse ? ' inverse' : ''}`} aria-label="AFIP home"><span className="v3-mark" aria-hidden="true"><i /><i /><i /></span><b>AFIP</b></a>
}

function SectionLabel({ n, children, light = false }: { n: string; children: React.ReactNode; light?: boolean }) {
  return <div className={`v3-label${light ? ' light' : ''}`}><span>{n}</span>{children}</div>
}

function HeroOrbit() {
  const [selected, setSelected] = useState(0)
  const nodes = [
    { name: 'Source records', amount: '2 synthetic sources', mark: '01' },
    { name: 'Normalized ledger', amount: '4 sample entries', mark: '02' },
    { name: 'Discrepancy signal', amount: '$120 unresolved', mark: '03' },
    { name: 'Evidence check', amount: 'Arithmetic verified', mark: '04' },
  ]
  return <div className="v3-orbit-wrap" aria-label="Interactive synthetic refund investigation stages">
    <div className="v3-orbit-top"><span>FIG. 01 / REFUND RECONCILIATION</span><span className="v3-live-label"><i /> SYNTHETIC DATA</span></div>
    <div className={`v3-orbit stage-${selected}`}>
      <div className="v3-orbit-ring ring-a" /><div className="v3-orbit-ring ring-b" /><div className="v3-orbit-ring ring-c" />
      <svg className="v3-orbit-path" viewBox="0 0 420 420" role="img" aria-label="Data path across four investigation stages"><circle cx="210" cy="210" r="147" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 7" /><path d="M210 63 A147 147 0 0 1 357 210" fill="none" stroke="currentColor" strokeWidth="2" className="v3-path-progress" /></svg>
      <div className="v3-orbit-core"><span className="v3-mark"><i /><i /><i /></span><b>AFIP</b><small>INVESTIGATION</small></div>
      {nodes.map((node, i) => <button key={node.name} className={`v3-orbit-node orbit-node-${i}${selected === i ? ' chosen' : ''}`} onClick={() => setSelected(i)} aria-pressed={selected === i} aria-label={`Select ${node.name}: ${node.amount}`}><span className="orbit-node-index">{node.mark}</span><span><b>{node.name}</b><small>{node.amount}</small></span><span className="orbit-node-check">{i < selected ? <Check size={13} /> : i === selected ? '•' : '·'}</span></button>)}
      <div className="v3-orbit-caption" aria-live="polite"><span>{nodes[selected].mark}</span> {nodes[selected].name}<small>{nodes[selected].amount}</small></div>
    </div>
    <div className="v3-orbit-bottom"><span>OBSERVED DATA <ArrowRight size={12} /> VERIFIED INSIGHT</span><a href="#investigation">Explore the investigation <ArrowDownRight size={13} /></a></div>
  </div>
}

function Investigation() {
  const [running, setRunning] = useState(false)
  const [active, setActive] = useState(-1)
  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => {
      if (active < runSteps.length - 1) setActive(active + 1)
      if (active >= runSteps.length - 2) setRunning(false)
    }, 850)
    return () => window.clearTimeout(timer)
  }, [active, running])
  const startRun = () => { setActive(0); setRunning(true) }
  return <section className="v3-investigation" id="investigation">
    <div className="v3-investigation-inner v3-wrap">
      <div className="v3-investigation-head"><div><SectionLabel n="02" light>LIVE WALKTHROUGH · SIMULATED</SectionLabel><h2>A refund came in.<br /><em>The numbers didn&apos;t.</em></h2><p>Follow a synthetic investigation from raw records to an independently checked result. The example does not establish why the refund is incomplete.</p></div><div className="v3-sim-stamp"><span>NO LIVE ACCOUNTS</span><span>NO EXTERNAL ACTIONS</span><span>ALL FIGURES ILLUSTRATIVE</span></div></div>
      <div className="v3-runner">
        <div className="v3-runner-main">
          <div className="v3-runner-bar"><span><i /> INVESTIGATION / REFUND-014</span><span className="v3-run-state">{running ? 'RUNNING' : active === runSteps.length - 1 ? 'COMPLETE · SYNTHETIC' : 'READY · SYNTHETIC'}</span></div>
          <div className="v3-runner-content">
            <div className="v3-execution">
              <div className="v3-progress-track" aria-label={`Investigation progress: ${Math.max(active + 1, 0)} of ${runSteps.length} stages`}><span style={{ width: `${active < 0 ? 0 : ((active + 1) / runSteps.length) * 100}%` }} /></div>
              {runSteps.map((step, i) => <div className={`v3-exec-step${i < active ? ' done' : ''}${i === active ? ' active' : ''}`} key={step.label}><span className="v3-step-icon">{i < active ? <Check size={13} /> : i === active && running ? <span className="v3-mini-spin" /> : <span>{String(i + 1).padStart(2, '0')}</span>}</span><span><b>{step.label}</b><small>{i < active || i === active ? step.log : 'Awaiting previous stage'}</small></span><time>{i < active ? 'DONE' : i === active ? 'NOW' : 'QUEUED'}</time></div>)}
              <button className="v3-run-button" onClick={running ? () => setRunning(false) : active === -1 || active === runSteps.length - 1 ? startRun : () => setRunning(true)} aria-label={running ? 'Pause synthetic investigation' : active > -1 && active < runSteps.length - 1 ? 'Continue synthetic investigation' : active === runSteps.length - 1 ? 'Run synthetic investigation again' : 'Run synthetic investigation'}>{running ? <Pause size={15} /> : <Play size={15} />}{running ? 'Pause simulation' : active > -1 && active < runSteps.length - 1 ? 'Continue simulation' : active === runSteps.length - 1 ? 'Run again' : 'Run investigation'}<span>synthetic workflow</span></button>
            </div>
            <div className="v3-runtime">
              <div className="v3-runtime-head"><span>RUNTIME TRACE</span><span>LOCAL SIMULATION</span></div>
              <div className="v3-logs" aria-live="polite" aria-atomic="true">
                <p><time>00:00:00</time><span className="log-muted">workflow.refund_reconciliation</span></p>
                {active < 0 ? <p className="log-wait">Start the simulation to inspect its execution trace.</p> : runSteps.slice(0, active + 1).map((step, i) => <p className="v3-log-entry" key={step.label}><time>00:00:0{i + 1}</time><span className={i === runSteps.length - 1 ? 'log-gold' : 'log-blue'}>{i === runSteps.length - 1 ? '[VERIFIED]' : '[TRACE]'} </span><span>{step.log}</span></p>)}
                {active === runSteps.length - 1 && <p className="log-gold">[NO ACTION] No dispute filed. Cause remains unknown.</p>}
              </div>
              <div className="v3-evidence-box"><div className="v3-evidence-title"><FileSearch size={15} /><span>LINKED EVIDENCE</span><span className="evidence-ref">2 REFERENCES</span></div><div><span className="evidence-doc">STMT-014</span><span>Observed credit</span><b>+$180.00</b></div><div><span className="evidence-doc">REF-002</span><span>Expected amount</span><b>$300.00</b></div></div>
            </div>
          </div>
          <div className="v3-reconcile-strip"><div><small>EXPECTED</small><b>$300.00</b></div><span className="reconcile-minus">−</span><div><small>OBSERVED</small><b>$180.00</b></div><span className="reconcile-equals">=</span><div className="reconcile-result"><small>UNRESOLVED</small><b>$120.00</b></div><p><ShieldCheck size={15} /> Deterministic arithmetic <span>·</span> Cause not determined</p></div>
        </div>
        <aside className="v3-investigation-aside"><div className="v3-aside-index">THE RESULT</div><div className="v3-result-icon"><BadgeCheck size={19} /></div><h3>{active === runSteps.length - 1 ? 'Math checks out.' : 'A difference is visible.'}</h3><p>{active === runSteps.length - 1 ? 'The calculation is verified. The $120 remainder is still unresolved.' : 'The observed credit is less than the reference amount. Run the simulation to follow the evidence.'}</p><div className="v3-result-rule" /><div className="v3-aside-facts"><span>Difference<b>$120.00</b></span><span>Cause<b>Not established</b></span><span>Next action<b>None taken</b></span></div><small className="v3-aside-note">A simulation—not a live financial investigation.</small></aside>
      </div>
      <p className="v3-investigation-disclaimer"><CircleHelp size={14} /> Simulated records and runtime. AFIP is in development; this preview does not connect to banks, identify the cause, or file a dispute.</p>
    </div>
  </section>
}

function Engine() {
  const [selected, setSelected] = useState(2)
  const active = stages[selected]
  return <section className="v3-engine v3-wrap" id="engine"><div className="v3-engine-heading"><div><SectionLabel n="03">THE INTELLIGENCE ENGINE</SectionLabel><h2>Agents can investigate.<br /><em>Math does the verifying.</em></h2></div><p>Not another row of boxes. Explore how structured data, bounded agent work, and independent checks relate.</p></div>
    <div className="v3-architecture">
      <div className="v3-architecture-top"><span>PROPOSED SYSTEM ARCHITECTURE</span><span><i /> INTERACTIVE MAP · SELECT A STAGE</span></div>
      <div className="v3-arch-layout">
        <div className="v3-arch-sources"><span className="v3-arch-lane-label">INPUTS</span><button className={`v3-arch-source${selected === 0 ? ' active' : ''}`} onClick={() => setSelected(0)}><WalletCards size={17} /><span><b>Plaid Sandbox</b><small>Illustrative account feed</small></span><span className="source-port" /></button><button className={`v3-arch-source${selected === 0 ? ' active' : ''}`} onClick={() => setSelected(0)}><FileSearch size={17} /><span><b>Financial statement</b><small>Example document input</small></span><span className="source-port" /></button></div>
        <div className="v3-arch-flow" aria-label="Selectable architecture stages">
          {stages.map((stage, i) => { const Icon = stage.icon; return <button key={stage.name} className={`v3-arch-stage${selected === i ? ' active' : ''}${i >= 4 ? ' agent-stage' : ''}${i === 5 ? ' verify-stage' : ''}`} onClick={() => setSelected(i)} aria-pressed={selected === i}><span className="v3-arch-node"><Icon size={17} /></span><span className="v3-arch-stage-copy"><small>{String(i + 1).padStart(2, '0')} / {stage.source.split(' · ')[0]}</small><b>{stage.name}</b></span>{i < stages.length - 1 && <span className={`v3-arch-connector${i === 3 ? ' branch-line' : ''}`} aria-hidden="true"><i /></span>}</button> })}
          <div className="v3-arch-branch-label">AGENT TOOLS · ALLOWLISTED</div>
          <div className="v3-arch-tool"><LockKeyhole size={13} /><span><b>Restricted MCP tools</b><small>Read-only · resource-scoped</small></span></div>
        </div>
        <div className="v3-arch-output"><span className="v3-arch-lane-label">OUTPUT</span><div className="v3-output-node"><Fingerprint size={18} /><b>Evidence-backed<br />finding</b><small>Verified separately</small><span className="output-check"><Check size={13} /></span></div></div>
      </div>
      <div className="v3-arch-detail" aria-live="polite"><div className="v3-detail-mark">{String(selected + 1).padStart(2, '0')}</div><div><span>{active.source}</span><h3>{active.title}</h3><p>{active.detail}</p></div><div className="v3-detail-arrow"><ArrowUpRight size={18} /></div></div>
      <div className="v3-arch-legend"><span><i className="legend-input" /> Structured financial data</span><span><i className="legend-agent" /> Bounded agent execution</span><span><i className="legend-verify" /> Independent verification</span></div>
    </div>
    <div className="v3-engine-foot"><span><GitBranch size={14} /> Agent execution is exploratory; verification is deterministic.</span><span>DESIGN CONCEPT · NOT A DEPLOYED SYSTEM</span></div>
  </section>
}

function Simulator() {
  const [income, setIncome] = useState(5200)
  const [expenses, setExpenses] = useState(3600)
  const [months, setMonths] = useState(6)
  const [balance, setBalance] = useState(1680)
  const [limit, setLimit] = useState(6000)
  const [eligible, setEligible] = useState(850)
  const [baseRate, setBaseRate] = useState(1)
  const monthlySurplus = income - expenses
  const projected = 2400 + monthlySurplus * months
  const utilization = limit > 0 ? Math.min(100, (balance / limit) * 100) : 0
  const baseCashback = eligible * baseRate / 100
  const altCashback = eligible * 1.5 / 100
  const monthWord = months === 1 ? 'month' : 'months'
  return <section className="v3-simulators" id="tools"><div className="v3-wrap v3-sim-inner"><div className="v3-sim-heading"><SectionLabel n="04">PERSONAL FINANCE, MADE TANGIBLE</SectionLabel><h2>Change an input.<br /><em>See the math.</em></h2><p>Small, transparent calculators using synthetic values. Adjust the controls; the arithmetic updates instantly in your browser.</p></div>
    <div className="v3-tool-grid">
      <article className="v3-tool-card v3-cashflow-card"><div className="v3-tool-head"><span className="tool-icon"><Activity size={17} /></span><span className="v3-tool-type">SCENARIO SIMULATOR</span><span className="v3-tool-sample">SYNTHETIC</span></div><h3>Cash-flow outlook</h3><p>Change monthly income, spending, and the period to see a simple running-balance estimate.</p><div className="v3-range-field"><label htmlFor="sim-income">Monthly income <b>${income.toLocaleString()}</b></label><input id="sim-income" type="range" min="2000" max="10000" step="100" value={income} onChange={(e) => setIncome(Number(e.target.value))} /></div><div className="v3-range-field"><label htmlFor="sim-expenses">Monthly expenses <b>${expenses.toLocaleString()}</b></label><input id="sim-expenses" type="range" min="1200" max="8000" step="100" value={expenses} onChange={(e) => setExpenses(Number(e.target.value))} /></div><div className="v3-range-field"><label htmlFor="sim-months">Projection period <b>{months} {monthWord}</b></label><input id="sim-months" type="range" min="1" max="12" step="1" value={months} onChange={(e) => setMonths(Number(e.target.value))} /></div><div className="v3-cash-result"><span>Illustrative ending balance<small>Starting balance $2,400 + monthly net × {months}</small></span><b className={projected < 0 ? 'negative' : ''}>${projected.toLocaleString()}</b></div><div className="v3-sim-formula">${income.toLocaleString()} income − ${expenses.toLocaleString()} expenses = ${monthlySurplus.toLocaleString()} monthly net</div></article>
      <article className="v3-tool-card"><div className="v3-tool-head"><span className="tool-icon"><WalletCards size={17} /></span><span className="v3-tool-type">CREDIT UTILIZATION</span><span className="v3-tool-sample">SYNTHETIC</span></div><h3>Put a percentage in context</h3><p>Adjust a card balance and its limit. This is arithmetic, not a credit score.</p><label className="v3-number-field">Card balance<input type="number" min="0" max="1000000" value={balance} onChange={(e) => setBalance(Math.max(0, Number(e.target.value) || 0))} aria-label="Credit card balance in dollars" /></label><label className="v3-number-field">Credit limit<input type="number" min="1" max="1000000" value={limit} onChange={(e) => setLimit(Math.max(1, Number(e.target.value) || 1))} aria-label="Credit card limit in dollars" /></label><div className="v3-util-result"><div><b>{utilization.toFixed(1)}<small>%</small></b><span>balance divided by limit</span></div><div className="v3-util-meter"><span style={{ width: `${utilization}%` }} /></div><small>${balance.toLocaleString()} ÷ ${limit.toLocaleString()}</small></div></article>
      <article className="v3-tool-card"><div className="v3-tool-head"><span className="tool-icon"><Sparkles size={17} /></span><span className="v3-tool-type">CASHBACK COMPARISON</span><span className="v3-tool-sample">ILLUSTRATIVE RATES</span></div><h3>Compare a hypothetical return</h3><p>Cashback estimates from eligible spend at the illustrative rates below. Terms and exclusions aren&apos;t modeled.</p><label className="v3-number-field">Eligible monthly spend<input type="number" min="0" max="100000" value={eligible} onChange={(e) => setEligible(Math.max(0, Number(e.target.value) || 0))} aria-label="Eligible monthly spend in dollars" /></label><label className="v3-number-field">Example card rate<input type="number" min="0" max="10" step="0.25" value={baseRate} onChange={(e) => setBaseRate(Math.max(0, Number(e.target.value) || 0))} aria-label="Example cashback rate percent" /></label><div className="v3-cashback-rows"><div><span>Card A · {baseRate}% illustrative</span><b>${baseCashback.toFixed(2)}</b></div><div><span>Card B · 1.5% illustrative</span><b>${altCashback.toFixed(2)}</b></div><small>Estimated monthly cashback; actual eligibility varies.</small></div></article>
      <article className="v3-tool-card v3-reminder-card"><div className="v3-tool-head"><span className="tool-icon"><CalendarClock size={17} /></span><span className="v3-tool-type">PAYMENT REMINDER PREVIEW</span><span className="v3-tool-sample">LOCAL PREVIEW</span></div><h3>A reminder, not a payment</h3><p>Preview a sample card reminder. Nothing is sent, scheduled, or paid.</p><div className="v3-reminder-preview"><span className="reminder-calendar"><CalendarClock size={17} /></span><span><b>Card payment due</b><small>Vista Card · synthetic account</small></span><span className="reminder-date">NOV 27</span></div><div className="v3-reminder-context"><Clock3 size={14} /> Illustrative reminder · due in 3 days</div><div className="v3-reminder-footer"><span>NO NOTIFICATION SENT</span><span>NO PAYMENT INITIATED</span></div></article>
    </div><p className="v3-sim-disclaimer"><CircleHelp size={14} /> All data and rates are illustrative. These tools are not financial, credit, or tax advice.</p></div></section>
}

function Dashboard() {
  const [tab, setTab] = useState<'overview' | 'activity' | 'investigation'>('overview')
  const tabs = [{ id: 'overview' as const, label: 'Overview' }, { id: 'activity' as const, label: 'Activity' }, { id: 'investigation' as const, label: 'Investigation' }]
  return <section className="v3-product-section v3-wrap" id="product"><div className="v3-product-heading"><div><SectionLabel n="05">ONE PERSONAL FINANCE WORKSPACE</SectionLabel><h2>One picture.<br /><em>Every part in context.</em></h2></div><p>A single synthetic dashboard brings accounts, activity, and a traceable finding together. Switch views to explore.</p></div>
    <div className="v3-dashboard"><div className="v3-dashboard-top"><div className="v3-window-dots"><i /><i /><i /></div><span>AFIP / PERSONAL WORKSPACE</span><span className="v3-demo-tag"><i /> SYNTHETIC PREVIEW</span></div><div className="v3-dashboard-layout"><aside className="v3-sidebar"><Mark /><span className="sidebar-caption">YOUR FINANCES</span><nav className="v3-dashboard-tabs" aria-label="Dashboard preview views" role="tablist">{tabs.map(({ id, label }, index) => <button type="button" role="tab" key={id} id={`dashboard-tab-${id}`} aria-controls={`dashboard-panel-${id}`} aria-selected={tab === id} tabIndex={tab === id ? 0 : -1} className={tab === id ? 'selected' : ''} onClick={() => setTab(id)} onKeyDown={(e) => { const forward = e.key === 'ArrowRight' || e.key === 'ArrowDown'; const backward = e.key === 'ArrowLeft' || e.key === 'ArrowUp'; if (forward || backward) { e.preventDefault(); const next = tabs[(index + (forward ? 1 : tabs.length - 1)) % tabs.length]; setTab(next.id); document.getElementById(`dashboard-tab-${next.id}`)?.focus() } }}><span>{index === 0 ? '◫' : index === 1 ? '↕' : '⌕'}</span>{label}</button>)}</nav><div className="v3-sidebar-note"><span className="v3-avatar">JD</span><span>Jordan Davis<small>Personal account</small></span></div></aside>
      <div className="v3-dashboard-content">
        <div className="v3-dashboard-welcome"><div><span className="v3-dashboard-eyebrow">MONDAY, NOVEMBER 24 · SAMPLE</span><h3>{tab === 'overview' ? 'Good morning, Jordan' : tab === 'activity' ? 'Recent activity' : 'Open investigation'}</h3><p>{tab === 'overview' ? 'Your financial picture, brought into focus.' : tab === 'activity' ? 'Synthetic transactions from this sample period.' : 'An evidence-backed difference, with no inferred cause.'}</p></div><button className="v3-period" aria-label="Sample period, this month" type="button">This month <ChevronDown size={13} /></button></div>
        <div role="tabpanel" id={`dashboard-panel-${tab}`} aria-labelledby={`dashboard-tab-${tab}`}>
          {tab === 'overview' && <><div className="v3-balance-row"><div className="v3-balance-card"><span>ILLUSTRATIVE TOTAL BALANCE</span><b>$18,420<small>.62</small></b><div className="v3-balance-foot"><span>Across 3 sample accounts</span><span className="positive-change"><ArrowUpRight size={13} /> 2.4%</span></div><svg viewBox="0 0 500 74" preserveAspectRatio="none" role="img" aria-label="Illustrative balance trend"><path d="M0 61 C40 55 50 35 87 45 S137 62 170 39 S216 44 247 30 S291 41 326 19 S365 34 400 13 S455 18 500 4" fill="none" stroke="currentColor" strokeWidth="2" /></svg></div><button className="v3-attention-card" type="button" onClick={() => setTab('investigation')}><span className="attention-label"><ScanLine size={13} /> NEEDS A CLOSER LOOK</span><b>One open<br />investigation</b><span>A refund amount doesn&apos;t yet reconcile.</span><strong>Review finding <ArrowRight size={13} /></strong></button></div><div className="v3-account-summary"><div className="v3-summary-heading">SAMPLE ACCOUNTS <span>3</span></div><div className="v3-account-row"><span className="account-badge">C</span><span>Checking<small>Example Bank ···· 2084</small></span><b>$8,240.18</b></div><div className="v3-account-row"><span className="account-badge savings">S</span><span>Savings<small>Example Bank ···· 4410</small></span><b>$7,180.44</b></div><div className="v3-account-row"><span className="account-badge card">V</span><span>Credit card<small>Example Card ···· 9032</small></span><b>$3,000.00</b></div></div></>}
          {tab === 'activity' && <div className="v3-activity-list"><div className="v3-summary-heading">SAMPLE TRANSACTIONS <span>3</span></div>{[{ merchant: 'NORTHSTAR AIR', context: 'Travel · Nov 18', amount: '−$284.00', state: 'Matched' }, { merchant: 'CITY MARKET', context: 'Groceries · Nov 17', amount: '−$68.42', state: 'Matched' }, { merchant: 'ACME HEALTH', context: 'Expected refund · Nov 14', amount: '+$180.00', state: 'Review' }].map((row) => <div className="v3-activity-row" key={row.merchant}><span className="activity-initial">{row.merchant[0]}</span><span>{row.merchant}<small>{row.context}</small></span><span className={row.state === 'Review' ? 'activity-review' : 'activity-matched'}>{row.state}</span><b>{row.amount}</b></div>)}</div>}
          {tab === 'investigation' && <div className="v3-dashboard-investigation"><div className="investigation-eyebrow"><span>OPEN · SYNTHETIC</span><span>REFUND-014</span></div><h4>Refund amount differs from expected</h4><div className="v3-dashboard-amounts"><div><small>Expected</small><b>$300.00</b></div><div><small>Received</small><b>$180.00</b></div><div><small>Unresolved</small><b>$120.00</b></div></div><p>One credit matched the sample statement. The remaining amount has no matched transaction here. Cause not established.</p></div>}
        </div><div className="v3-dashboard-foot"><span><i /> SYNTHETIC DATA · NO LIVE BANK CONNECTION</span><span>PERSONAL FINANCIAL INTELLIGENCE CONCEPT</span></div>
      </div></div></div>
    <div className="v3-product-story"><span className="story-marker"><span className="v3-mark"><i /><i /><i /></span></span><div><span>NOT JUST A PRETTIER BALANCE</span><h3>Context is the product.</h3><p>A balance tells you where you are. Reconciled activity helps show what changed, what matches, and what still needs an explanation—without pretending the unknown is known.</p></div><a href="#investigation">See how it works <ArrowRight size={14} /></a></div>
  </section>
}

function Boundaries() {
  const items = [
    { icon: LockKeyhole, title: 'Read-only by design', text: 'The proposed concept is for reading financial records—not initiating payments or moving money.' },
    { icon: Network, title: 'Scoped agent access', text: 'Agent workflows are designed around explicitly permitted, resource-scoped tools.' },
    { icon: ShieldCheck, title: 'Verification stays separate', text: 'A model can explore context; deterministic rules independently verify financial arithmetic.' },
    { icon: FileSearch, title: 'A prototype, not a promise', text: 'AFIP is under development. No production integrations, security certification, or live financial capability is claimed.' },
  ]
  return <section className="v3-boundaries" id="security"><div className="v3-wrap v3-boundary-inner"><div><SectionLabel n="06" light>BUILT WITH SECURITY</SectionLabel><h2>Financial intelligence<br />needs clear limits.</h2><p>AFIP is under development. These are design principles—not a claim of production readiness.</p></div><div className="v3-boundary-list">{items.map(({ icon: Icon, title, text }, i) => <article key={title}><Icon size={18} /><div><h3>{title}</h3><p>{text}</p></div><span>{String(i + 1).padStart(2, '0')}</span></article>)}</div></div></section>
}

function FAQ() {
  const questions = [
    ['What is AFIP?', 'AFIP (Agentic Financial Intelligence Platform) is a prototype concept for personal financial intelligence: bringing records together, reconciling activity, and making evidence easier to inspect. This website uses synthetic data.'],
    ['Does the demo connect to a real bank?', 'No. The accounts, balances, transactions, and simulation traces are synthetic. There is no live banking connection or authentication in this prototype.'],
    ['Does the $120 difference mean a refund was withheld?', 'No. The example only compares a $300 expected amount with a $180 observed credit. The $120 remainder is unresolved and its cause is not established.'],
    ['Can AFIP file a dispute or move money?', 'No. The prototype does not initiate payments, submit disputes, or take external actions.'],
    ['Are these financial tools advice?', 'No. The calculators demonstrate basic arithmetic on illustrative inputs. They are not personalized financial, credit, tax, or investment advice.'],
  ]
  return <section className="v3-faq v3-wrap" id="faq"><div className="v3-faq-heading"><SectionLabel n="07">GOOD QUESTIONS</SectionLabel><h2>Clear answers<br />matter, too.</h2><p>What the prototype shows—and what it doesn&apos;t.</p></div><div className="v3-faq-list">{questions.map(([q, a]) => <details key={q}><summary>{q}<ChevronDown size={17} /></summary><p>{a}</p></details>)}</div></section>
}

export default function AfipV3() {
  const [mobileOpen, setMobileOpen] = useState(false)
  useEffect(() => {
    if (!mobileOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mobileOpen])

  return <main className="v3-site" id="top"><header className="v3-header"><div className="v3-header-inner"><Mark /><nav className={`v3-nav${mobileOpen ? ' open' : ''}`} id="primary-navigation" aria-label="Main navigation"><a href="#product" onClick={() => setMobileOpen(false)}>Platform</a><a href="#engine" onClick={() => setMobileOpen(false)}>Intelligence Engine</a><a href="#tools" onClick={() => setMobileOpen(false)}>Explore Tools</a><a href="#security" onClick={() => setMobileOpen(false)}>Security</a><Link className="v3-mobile-signin" href="/sign-in" onClick={() => setMobileOpen(false)}>Sign in</Link><Link className="v3-mobile-start" href="/sign-up" onClick={() => setMobileOpen(false)}>Get started <ArrowRight size={14} /></Link></nav><div className="v3-header-actions"><Link className="v3-sign-in" href="/sign-in">Sign in</Link><Link className="v3-get-started" href="/sign-up">Get started <ArrowRight size={14} /></Link><button type="button" className="v3-menu-button" aria-expanded={mobileOpen} aria-controls="primary-navigation" aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X size={19} /> : <Menu size={19} />}</button></div></div></header>
    <section className="v3-hero v3-wrap"><div className="v3-hero-copy"><SectionLabel n="01">YOUR FINANCIALS, IN CONTEXT</SectionLabel><h1>Money has a lot<br />to <em>tell you.</em></h1><p>AFIP connects the dots across your finances—reconciling what happened, surfacing what matters, and showing its work along the way.</p><div className="v3-hero-actions"><a className="v3-button primary" href="#investigation">Try demo <ArrowRight size={15} /></a><a className="v3-text-link" href="#product">Explore the product <ArrowDownRight size={15} /></a></div><div className="v3-hero-proof"><span><Check size={13} /></span> Simulated financial data · no live bank connections</div></div><HeroOrbit /></section>
    <div className="v3-ribbon" aria-label="Platform principles"><div className="v3-wrap"><span>CONNECT THE RECORDS</span><i /><span>RECONCILE THE ACTIVITY</span><i /><span>INVESTIGATE THE EXCEPTIONS</span><i /><span>SHOW THE EVIDENCE</span></div></div>
    <section className="v3-intro v3-wrap"><div><SectionLabel n="A">THE PREMISE</SectionLabel><h2>Clarity is not<br />another chart.</h2></div><p>It is the confidence that your financial picture has been assembled carefully—and that every conclusion can be traced back to evidence.</p><div className="v3-intro-rule" /></section>
    <Investigation />
    <Engine />
    <Simulator />
    <Dashboard />
    <Boundaries />
    <FAQ />
    <section className="v3-final"><div className="v3-wrap"><span className="v3-final-mark"><span className="v3-mark"><i /><i /><i /></span></span><SectionLabel n="AFIP" light>A CLEARER FINANCIAL PICTURE</SectionLabel><h2>Follow the numbers<br />to what matters.</h2><p>Explore the AFIP concept—one evidence-backed finding at a time.</p><a className="v3-button light-button" href="#investigation">Explore the synthetic investigation <ArrowRight size={15} /></a><small>PROTOTYPE · NO BANKING CONNECTIONS · NO EXTERNAL ACTIONS</small></div></section>
    <footer className="v3-footer"><div className="v3-wrap"><div className="v3-footer-top"><Mark inverse /><p>Agentic Financial Intelligence Platform<br />A prototype for more legible personal finance.</p><nav aria-label="Footer navigation"><a href="#product">Product</a><a href="#engine">Intelligence engine</a><a href="#security">Security</a><a href="#faq">FAQ</a></nav><a href="#top" className="v3-back-top">Back to top <ArrowUpRight size={14} /></a></div><div className="v3-footer-bottom"><span>© 2026 AFIP · CONCEPT PROTOTYPE</span><span>Illustrative synthetic data. Not financial advice.</span><span>BUILT FOR CLARITY, NOT CERTAINTY.</span></div></div></footer>
  </main>
}
