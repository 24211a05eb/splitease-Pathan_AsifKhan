const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

export function formatCurrency(amount) {
  return currencyFormatter.format(amount)
}

export function getExpenseSummary(members, expenses) {
  const totalPaise = expenses.reduce(
    (total, expense) => total + Math.round(Number(expense.amount) * 100),
    0,
  )
  const equalShare = members.length ? totalPaise / 100 / members.length : 0
  const baseSharePaise = members.length
    ? Math.floor(totalPaise / members.length)
    : 0
  const extraSharePaise = members.length ? totalPaise % members.length : 0

  const balances = members.map((member, index) => {
    const paidPaise = expenses.reduce((total, expense) => {
      if (expense.paidBy !== member.name) return total
      return total + Math.round(Number(expense.amount) * 100)
    }, 0)
    const memberSharePaise =
      baseSharePaise + (index < extraSharePaise ? 1 : 0)
    const paid = paidPaise / 100
    const memberShare = memberSharePaise / 100
    const netBalance = (paidPaise - memberSharePaise) / 100

    return {
      ...member,
      paid,
      equalShare: memberShare,
      netBalance,
      status: netBalance > 0.004 ? 'gets-back' : netBalance < -0.004 ? 'owes' : 'settled',
    }
  })

  return {
    totalExpenses: totalPaise / 100,
    equalShare,
    balances,
  }
}
