import { formatCurrency } from '../utils/expenseCalculations.js'

function ExpenseList({ expenses, members, onDeleteExpense }) {
  const memberById = new Map(members.map((member) => [member.id, member.name]))
  const recentExpenses = [...expenses].reverse()

  return (
    <section className="panel expense-list-panel" aria-labelledby="expenses-title">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">THE LATEST</p>
          <h2 id="expenses-title">Recent expenses</h2>
        </div>
        {expenses.length > 0 && (
          <span className="subtle-count">
            {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'}
          </span>
        )}
      </div>

      {recentExpenses.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            +
          </span>
          <p className="empty-title">No expenses yet</p>
          <p className="empty-copy">Add the first shared cost to get started.</p>
        </div>
      ) : (
        <ul className="expense-list">
          {recentExpenses.map((expense) => (
            <li className="expense-row" key={expense.id}>
              <span className="expense-icon" aria-hidden="true">
                ↗
              </span>
              <div className="expense-details">
                <p className="expense-name">{expense.description}</p>
                <p className="expense-meta">
                  Paid by {memberById.get(expense.paidBy) || 'Unknown member'} ·{' '}
                  {new Date(expense.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                  })}
                </p>
              </div>
              <strong className="expense-amount">
                {formatCurrency(expense.amount)}
              </strong>
              <button
                aria-label={`Delete ${expense.description}`}
                className="icon-button delete-button"
                onClick={() => onDeleteExpense(expense.id)}
                type="button"
              >
                <span aria-hidden="true">×</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default ExpenseList
