import { useState } from 'react'
import { formatCurrency } from '../utils/expenseCalculations.js'

function ExpenseList({ expenses, members, onDeleteExpense, onUpdateExpense }) {
  const [editingId, setEditingId] = useState('')
  const [draft, setDraft] = useState({ description: '', amount: '', paidBy: '' })
  const [error, setError] = useState('')
  const recentExpenses = [...expenses].sort(
    (left, right) => new Date(right.date) - new Date(left.date),
  )

  function startEditing(expense) {
    setEditingId(expense.id)
    setDraft({
      description: expense.description,
      amount: String(expense.amount),
      paidBy: expense.paidBy,
    })
    setError('')
  }

  async function handleEdit(event) {
    event.preventDefault()
    const description = draft.description.trim()
    const amount = Number(draft.amount)

    if (!description) {
      setError('Description is required.')
      return
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Enter an amount greater than ₹0.')
      return
    }
    if (!draft.paidBy) {
      setError('Choose who paid for this expense.')
      return
    }

    const updated = await onUpdateExpense(editingId, {
      description,
      amount: Math.round(amount * 100) / 100,
      paidBy: draft.paidBy,
    })
    if (updated) {
      setEditingId('')
      setError('')
    }
  }

  function cancelEditing() {
    setEditingId('')
    setError('')
  }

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
              {editingId === expense.id ? (
                <form className="expense-edit-form" onSubmit={handleEdit}>
                  <label>
                    Description
                    <input
                      maxLength={80}
                      onChange={(event) =>
                        setDraft((current) => ({
                          ...current,
                          description: event.target.value,
                        }))
                      }
                      value={draft.description}
                    />
                  </label>
                  <label>
                    Amount
                    <input
                      min="0.01"
                      onChange={(event) =>
                        setDraft((current) => ({
                          ...current,
                          amount: event.target.value,
                        }))
                      }
                      step="0.01"
                      type="number"
                      value={draft.amount}
                    />
                  </label>
                  <label>
                    Paid by
                    <select
                      onChange={(event) =>
                        setDraft((current) => ({
                          ...current,
                          paidBy: event.target.value,
                        }))
                      }
                      value={draft.paidBy}
                    >
                      {members.map((member) => (
                        <option key={member.id} value={member.name}>
                          {member.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="expense-edit-actions">
                    <button className="button button-primary" type="submit">
                      Save
                    </button>
                    <button
                      className="button button-secondary"
                      onClick={cancelEditing}
                      type="button"
                    >
                      Cancel
                    </button>
                  </div>
                  {error && (
                    <p className="form-error" role="alert">
                      {error}
                    </p>
                  )}
                </form>
              ) : (
                <>
                  <span className="expense-icon" aria-hidden="true">
                    ↗
                  </span>
                  <div className="expense-details">
                    <p className="expense-name">{expense.description}</p>
                    <p className="expense-meta">
                      Paid by {expense.paidBy} ·{' '}
                      {new Date(expense.date).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <strong className="expense-amount">
                    {formatCurrency(expense.amount)}
                  </strong>
                  <button
                    aria-label={`Edit ${expense.description}`}
                    className="text-button edit-expense-button"
                    onClick={() => startEditing(expense)}
                    type="button"
                  >
                    Edit
                  </button>
                  <button
                    aria-label={`Delete ${expense.description}`}
                    className="icon-button delete-button"
                    onClick={() => onDeleteExpense(expense.id)}
                    type="button"
                  >
                    <span aria-hidden="true">×</span>
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default ExpenseList
