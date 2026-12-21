import { useEffect, useMemo, useState } from 'react'
import BalanceList from './components/BalanceList.jsx'
import ExpenseForm from './components/ExpenseForm.jsx'
import ExpenseList from './components/ExpenseList.jsx'
import GroupPanel from './components/GroupPanel.jsx'
import SummaryCards from './components/SummaryCards.jsx'
import { groupApi } from './api/spliteasyApi.js'
import { getExpenseSummary } from './utils/expenseCalculations.js'

export default function Expenses({ group, onBack }) {
  const api = useMemo(() => groupApi(group.id), [group.id])
  const [names, setNames] = useState(group.members)
  const members = names.map(name => ({ id: name, name }))
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState('')
  const [notice, setNotice] = useState('')
  const summary = getExpenseSummary(members, expenses)

  useEffect(() => {
    let active = true

    api.getExpenses()
      .then(items => { if (active) setExpenses(items) })
      .catch(error => { if (active) setApiError(error.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [api])

  async function addMember(name) {
    setApiError('')
    try {
      setNames((await api.addMember(name)).members)
      setNotice(name + ' was added.')
      return true
    } catch (error) {
      setApiError(error.message)
      return false
    }
  }

  async function removeMember(name) {
    setApiError('')
    try {
      setNames((await api.removeMember(name)).members)
      setExpenses(items => items.filter(item => item.paidBy !== name))
      setNotice(name + ' was removed.')
    } catch (error) {
      setApiError(error.message)
    }
  }

  async function addExpense(expenseDetails) {
    setApiError('')
    try {
      const expense = await api.addExpense(expenseDetails)
      setExpenses((current) =>
        [...current, expense].sort(
          (left, right) => new Date(right.date) - new Date(left.date),
        ),
      )
      setNotice(`${expense.description} was added.`)
      return true
    } catch (error) {
      setApiError(error.message)
      return false
    }
  }

  async function updateExpense(expenseId, expenseDetails) {
    setApiError('')
    try {
      const updatedExpense = await api.updateExpense(
        expenseId,
        expenseDetails,
      )
      setExpenses((current) =>
        current
          .map((expense) =>
            expense.id === expenseId ? updatedExpense : expense,
          )
          .sort((left, right) => new Date(right.date) - new Date(left.date)),
      )
      setNotice(`${updatedExpense.description} was updated.`)
      return true
    } catch (error) {
      setApiError(error.message)
      return false
    }
  }

  async function deleteExpense(expenseId) {
    const expense = expenses.find((item) => item.id === expenseId)
    setApiError('')
    try {
      await api.deleteExpense(expenseId)
      setExpenses((current) => current.filter((item) => item.id !== expenseId))
      if (expense) setNotice(`${expense.description} was deleted.`)
    } catch (error) {
      setApiError(error.message)
    }
  }

  return (
    <>
      <button className="text-button" onClick={onBack}>Back to groups</button>
      <section className="welcome-row">
        <div>
          <p className="eyebrow">GROUP OVERVIEW</p>
          <h1>{group.name}</h1>
        </div>
      </section>
      {loading ? (
        <p className="loading-message" role="status">
          Loading expenses…
        </p>
      ) : (
        <>
          {apiError && (
            <p className="api-error" role="alert">
              {apiError}
            </p>
          )}
          {notice && (
            <p className="notice" role="status">
              <span aria-hidden="true">✓</span> {notice}
              <button
                aria-label="Dismiss message"
                className="notice-dismiss"
                onClick={() => setNotice('')}
                type="button"
              >
                ×
              </button>
            </p>
          )}
          <SummaryCards expenses={expenses} members={members} summary={summary} />

          <div className="dashboard-grid">
            <div className="dashboard-main-column">
              <section className="panel add-expense-panel" aria-labelledby="add-expense-title">
                <div className="panel-heading">
                  <div>
                    <p className="section-kicker">LOG IT AS YOU GO</p>
                    <h2 id="add-expense-title">Add an expense</h2>
                  </div>
                  <span className="panel-heading-icon" aria-hidden="true">
                    +
                  </span>
                </div>
                <ExpenseForm members={members} onAddExpense={addExpense} />
              </section>

              <ExpenseList
                expenses={expenses}
                members={members}
                onDeleteExpense={deleteExpense}
                onUpdateExpense={updateExpense}
              />
            </div>

            <aside className="dashboard-side-column">
              <GroupPanel
                expenses={expenses}
                groupName={group.name}
                members={members}
                onAddMember={addMember}
                onRemoveMember={removeMember}
              />
              <BalanceList
                balances={summary.balances}
                memberCount={members.length}
              />
            </aside>
          </div>
        </>
      )}

    </>
  )
}
