import test from 'node:test'
import assert from 'node:assert/strict'
import {
  calculateCashback,
  calculateCreditUtilization,
  deriveBalanceHistory,
  dollarsToCents,
  parseNonNegativeMoney,
  projectCashFlow,
  summarizeAccounts,
} from './financial-calculations.mjs'

test('credit utilization remains accurate above 100 percent', () => {
  assert.equal(calculateCreditUtilization(125_000, 100_000), 125)
  assert.equal(calculateCreditUtilization(0, 100_000), 0)
})

test('credit utilization rejects zero, negative, and invalid values', () => {
  assert.equal(calculateCreditUtilization(1_000, 0), null)
  assert.equal(calculateCreditUtilization(1_000, -1), null)
  assert.equal(calculateCreditUtilization(-1, 1_000), null)
  assert.equal(calculateCreditUtilization(Number.NaN, 1_000), null)
})

test('money parsing converts valid amounts to integer cents and rejects invalid input', () => {
  assert.equal(dollarsToCents(12.345), 1_235)
  assert.equal(parseNonNegativeMoney('42.19'), 4_219)
  assert.equal(parseNonNegativeMoney(''), null)
  assert.equal(parseNonNegativeMoney('-3'), null)
  assert.equal(parseNonNegativeMoney('nope'), null)
})

test('cash-flow projection uses cents and permits a negative ending balance', () => {
  assert.equal(projectCashFlow(520_000, 610_000, 3, 240_000), -30_000)
  assert.equal(projectCashFlow(520_000, 360_000, 0, 240_000), 240_000)
  assert.equal(projectCashFlow(-1, 360_000, 6, 240_000), null)
  assert.equal(projectCashFlow(520_000, 360_000, 1.5, 240_000), null)
})

test('cashback rounds to cents and rejects invalid rates and spend', () => {
  assert.equal(calculateCashback(85_000, 1), 850)
  assert.equal(calculateCashback(85_000, 1.5), 1_275)
  assert.equal(calculateCashback(0, 2), 0)
  assert.equal(calculateCashback(-1, 1), null)
  assert.equal(calculateCashback(85_000, -0.1), null)
})

test('account summary separates assets, liabilities, and net position', () => {
  assert.deepEqual(summarizeAccounts([
    { kind: 'asset', balanceCents: 824_018 },
    { kind: 'asset', balanceCents: 718_044 },
    { kind: 'liability', balanceCents: 300_000 },
  ]), {
    assetsCents: 1_542_062,
    liabilitiesCents: 300_000,
    netPositionCents: 1_242_062,
  })
  assert.equal(summarizeAccounts([{ kind: 'asset', balanceCents: -1 }]), null)
})

test('balance history ends at the current account summary', () => {
  assert.deepEqual(deriveBalanceHistory(1_242_062, [21_200, 47_300, -15_600]), [1_189_162, 1_210_362, 1_257_662, 1_242_062])
})
