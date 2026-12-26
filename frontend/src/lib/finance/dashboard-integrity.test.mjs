import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve, sep } from 'node:path'
import test from 'node:test'
import ts from 'typescript'
import { fileURLToPath, pathToFileURL } from 'node:url'

const compiledDirectory = await mkdtemp(join(tmpdir(), 'afip-dashboard-regression-'))
for (const name of ['format', 'demo-data', 'selectors']) {
  const source = await readFile(new URL(`./${name}.ts`, import.meta.url), 'utf8')
  const output = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText.replace(/(from\s+['"])(\.\/[^'"]+?)(?:\.ts)?(['"])/g, '$1$2.mjs$3')
  await writeFile(join(compiledDirectory, `${name}.mjs`), output, 'utf8')
}

const data = await import(pathToFileURL(join(compiledDirectory, 'demo-data.mjs')).href)
const selectors = await import(pathToFileURL(join(compiledDirectory, 'selectors.mjs')).href)
const { fromCents, sumMoney, toCents } = await import(pathToFileURL(join(compiledDirectory, 'format.mjs')).href)

test.after(async () => {
  const temporaryRoot = resolve(tmpdir())
  const target = resolve(compiledDirectory)
  if (!target.startsWith(`${temporaryRoot}${sep}`)) throw new Error('Dashboard test temporary path escaped the OS temp directory.')
  await rm(target, { recursive: true, force: true })
})

const cents = (amount) => toCents(amount)

test('demo asset, liability and net worth totals reconcile to cents', () => {
  assert.equal(cents(data.assetsTotal), 22_699_520)
  assert.equal(cents(data.liabilitiesTotal), 1_490_287)
  assert.equal(cents(data.netWorthTotal), 21_209_233)
  assert.equal(cents(data.assetsTotal) - cents(data.liabilitiesTotal), cents(data.netWorthTotal))
})

test('monthly income, expenses, savings and net worth roll forward exactly', () => {
  const income = sumMoney(data.monthly, (month) => month.income)
  const expenses = sumMoney(data.monthly, (month) => month.expenses)
  const saved = sumMoney(data.monthly, (month) => month.saved)
  const drift = data.monthly.reduce((total, month, index) => {
    const previous = index === 0 ? data.openingNetWorth : data.monthly[index - 1].netWorth
    return total + cents(month.netWorth) - cents(previous) - cents(month.saved)
  }, 0)

  assert.equal(cents(income), 11_983_000)
  assert.equal(cents(expenses), 9_021_000)
  assert.equal(cents(saved), 2_962_000)
  assert.equal(cents(data.monthly[11].netWorth), cents(data.openingNetWorth) + cents(saved) + drift)
  assert.equal(data.monthly[11].partial, true)
  assert.equal(data.asOfShort, '24 Dec 2026')
})

test('selected periods and spending allocations preserve exact totals', () => {
  for (const period of ['1M', '3M', '6M', '12M']) {
    const window = selectors.getPeriodWindow(period)
    const rows = selectors.getSpendingBreakdown(period)
    assert.equal(window.months.length, Number.parseInt(period, 10))
    assert.equal(cents(sumMoney(rows, (row) => row.amount)), cents(window.expenses))
    assert.equal(cents(window.income) - cents(window.expenses), cents(window.saved))
    assert.equal(window.months.at(-1).key, 'dec')
  }
})

test('credit utilization and reconciliation counts are internally consistent', () => {
  assert.equal(cents(data.creditTotals.balance), 342_287)
  assert.equal(cents(data.creditTotals.limit), 2_100_000)
  assert.equal(data.creditTotals.balance / data.creditTotals.limit, selectors.getCreditSummary().utilization)
  assert.equal(data.reconciliation.matched + data.reconciliation.timing + data.reconciliation.unresolved, data.reconciliation.records)
  assert.equal(data.reconciliation.matchRate, data.reconciliation.matched / data.reconciliation.records)
})

test('projected loan balances and interest are cent values', () => {
  const projection = selectors.getScenarioPreview().baseline
  assert.equal(cents(projection.series[0].balance), cents(data.accounts.find((account) => account.id === 'auto').balance))
  assert.ok(projection.series.every((entry) => Number.isSafeInteger(cents(entry.balance))))
  assert.ok(Number.isSafeInteger(cents(projection.totalInterest)))
})

test('all nine module routes are protected and the active layout owns auth and onboarding checks', async () => {
  const read = async (relativePath) => readFile(fileURLToPath(new URL(relativePath, import.meta.url)), 'utf8')
  const [modules, modulePage, layout, proxy] = await Promise.all([
    read('../../lib/modules.ts'),
    read('../../app/(workspace)/[module]/page.tsx'),
    read('../../app/(workspace)/layout.tsx'),
    read('../../proxy.ts'),
  ])

  for (const slug of ['overview', 'accounts', 'reconciliation', 'anomalies', 'investigations', 'simulator', 'credit', 'offers', 'monitoring']) {
    assert.match(modules, new RegExp(`slug: '${slug}'`))
  }
  assert.match(modulePage, /generateStaticParams/)
  assert.match(layout, /auth\.protect\(\)/)
  assert.match(layout, /RouteAccessGate route="workspace"/)
  for (const route of ['/dashboard', '/accounts', '/reconciliation', '/anomalies', '/investigations', '/simulator', '/credit', '/offers', '/monitoring']) {
    assert.ok(proxy.includes(`"${route}"`), `Expected ${route} to be protected`)
  }
})

test('personal mode gates synthetic previews, notices and sidebar counts', async () => {
  const read = async (relativePath) => readFile(fileURLToPath(new URL(relativePath, import.meta.url)), 'utf8')
  const [overview, moduleView, topbar, sidebar, provider, creditPreview] = await Promise.all([
    read('../../components/overview/overview-view.tsx'),
    read('../../components/modules/module-view.tsx'),
    read('../../components/workspace/topbar.tsx'),
    read('../../components/workspace/sidebar.tsx'),
    read('../../components/workspace/workspace-provider.tsx'),
    read('../../components/modules/previews/credit-preview.tsx'),
  ])

  assert.match(overview, /mode === 'demo' \? <DemoOverview \/> : <PersonalOverview \/>/)
  assert.match(moduleView, /mode === 'demo' && Preview/)
  assert.match(topbar, /const visibleNotices = isDemo \? notices : \[\]/)
  assert.match(sidebar, /mode === 'demo' && item\.badge/)
  assert.match(provider, /if \(!response\.ok \|\| result\.mode !== next\)/)
  assert.ok(provider.indexOf('setModeState(result.mode)') > provider.indexOf('if (!response.ok'))
  assert.match(provider, /Your current workspace is unchanged/)
  assert.doesNotMatch(creditPreview, /user-provided/)
})

test('sidebar categories and compact navigation preserve accessibility and local preferences', async () => {
  const read = async (relativePath) => readFile(fileURLToPath(new URL(relativePath, import.meta.url)), 'utf8')
  const [sidebar, shell, topbar, rootLayout, styles, modules] = await Promise.all([
    read('../../components/workspace/sidebar.tsx'),
    read('../../components/workspace/app-shell.tsx'),
    read('../../components/workspace/topbar.tsx'),
    read('../../app/layout.tsx'),
    read('../../app/globals.css'),
    read('../../lib/modules.ts'),
  ])

  for (const category of ['Observe', 'Reconcile', 'Investigate', 'Optimize', 'Monitor']) {
    assert.ok(modules.includes(`'${category}'`), `Missing ${category} category in module navigation`)
  }
  assert.match(sidebar, /moduleGroups\.map/)
  assert.match(sidebar, /aria-expanded=\{expanded\}/)
  assert.match(sidebar, /aria-controls=\{groupId\}/)
  assert.match(sidebar, /ChevronDown/)
  assert.match(sidebar, /ChevronRight/)
  assert.match(sidebar, /aria-label=\{collapsed \? item\.navLabel : undefined\}/)
  assert.match(sidebar, /aria-describedby=\{collapsed \? `\$\{idPrefix\}-navigation-tooltip` : undefined\}/)
  assert.match(sidebar, /role="tooltip"/)
  assert.match(sidebar, /onGroupExpandedChange\(activeGroup\.group, true\)/)
  assert.match(sidebar, /hidden lg:flex flex-col/)
  assert.match(sidebar, /collapsed \? 'w-16' : 'w-\[15rem\]'/)
  assert.match(sidebar, /aria-label=\{collapsed \? 'Expand sidebar' : 'Collapse sidebar'\}/)
  assert.match(shell, /afip\.sidebar\.collapsed\.v1/)
  assert.match(shell, /afip\.sidebar\.groups\.v1/)
  assert.match(shell, /preferences\.collapsed \? 'lg:pl-16' : 'lg:pl-\[15rem\]'/)
  assert.match(shell, /useSyncExternalStore/)
  assert.match(shell, /let collapsed = false/)
  assert.match(shell, /const expandedGroups = initialExpandedGroups\(\)/)
  assert.match(shell, /typeof storedValue === 'boolean'/)
  assert.match(shell, /Invalid or unavailable local preferences leave the expanded defaults in place/)
  assert.match(topbar, /aria-expanded=\{navOpen\}/)
  assert.match(sidebar, /focusable/)
  assert.match(sidebar, /event\.key === 'Escape'/)
  assert.match(shell, /menuButtonRef\.current\?\.focus\(\)/)
  assert.match(rootLayout, /data-scroll-behavior="smooth"/)
  assert.match(styles, /prefers-reduced-motion: reduce/)
})

test('money conversion and derived displays keep two decimal places', () => {
  assert.equal(fromCents(toCents(0.29)), 0.29)
  assert.equal(fromCents(toCents(21_209.23)), 21_209.23)
})
