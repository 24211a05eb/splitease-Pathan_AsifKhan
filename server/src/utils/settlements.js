// Keep the same remainder order as the dashboard. All arithmetic is in paise.
export function calculateSettlements(members, expenses) {
  const paid = new Map(members.map(name => [name, 0]))
  let total = 0
  for (const { paidBy, amount } of expenses) {
    const value = Math.round(amount * 100)
    total += value
    paid.set(paidBy, paid.get(paidBy) + value)
  }

  const base = Math.floor(total / members.length)
  const remaining = members.map((name, i) =>
    paid.get(name) - base - (i < total % members.length ? 1 : 0))
  const balances = members.map((name, i) => ({ name, balance: remaining[i] / 100 }))
  const payments = []
  while (payments.length < members.length - 1) {
    const low = Math.min(...remaining)
    const high = Math.max(...remaining)
    if (low >= 0 || high <= 0) break
    const from = remaining.indexOf(low)
    const to = remaining.indexOf(high)
    const amount = Math.min(-low, high)
    payments.push({ from: members[from], to: members[to], amount: amount / 100 })
    remaining[from] += amount
    remaining[to] -= amount
  }
  return {
    total: total / 100,
    sharePerPerson: members.length ? Math.round(total / members.length) / 100 : 0,
    balances,
    payments,
  }
}
