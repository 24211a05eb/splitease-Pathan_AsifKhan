import assert from 'node:assert/strict'
import { test } from 'node:test'
import { calculateSettlements } from '../src/utils/settlements.js'

function check(members, amounts, count) {
  const expenses = amounts.map((amount, i) => ({ amount, paidBy: members[i] }))
  const result = calculateSettlements(members, expenses)
  assert.equal(result.payments.length, count)
  const net = new Map(result.balances.map(({ name, balance }) => [name, Math.round(balance * 100)]))
  for (const { from, to, amount } of result.payments) {
    assert.ok(amount >= 0.01)
    net.set(from, net.get(from) + Math.round(amount * 100))
    net.set(to, net.get(to) - Math.round(amount * 100))
  }
  assert.ok([...net.values()].every(value => value === 0))
  return result
}

test('three people pay the largest debt first', () => {
  const result = check(['Aman', 'Riya', 'Karan'], [900, 300], 2)
  assert.equal(result.total, 1200)
  assert.equal(result.sharePerPerson, 400)
  assert.deepEqual(result.payments, [
    { from: 'Karan', to: 'Aman', amount: 400 },
    { from: 'Riya', to: 'Aman', amount: 100 },
  ])
})

test('four people settle with three transfers', () => {
  const result = check([...'ABCD'], [1000, 600], 3)
  assert.deepEqual(result.balances.map(row => row.balance), [600, 200, -400, -400])
})

test('equal contributions', () => check(['A', 'B'], [50, 50], 0))
test('empty ledger', () => check(['A', 'B'], [], 0))
test('indivisible share allocates the extra paise once', () => {
  const result = check(['A', 'B', 'C'], [100], 2)
  assert.deepEqual(result.payments.map(row => row.amount), [33.33, 33.33])
})
test('sub-paise residue creates no payment', () => check(['A', 'B'], [0.1 + 0.2, 0.3], 0))
