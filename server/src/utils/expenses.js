export function serializeExpense(expense) {
  return {
    id: expense._id.toString(),
    description: expense.description,
    amount: expense.amount,
    paidBy: expense.paidBy,
    date: expense.date.toISOString(),
  }
}
