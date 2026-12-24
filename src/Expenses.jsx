import SettleUp from './components/SettleUp.jsx'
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
  const [expenses, setExpenses] = useState(null)
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState('')
  const [notice, setNotice] = useState('')
  const summary = getExpenseSummary(members, expenses ?? [])
  const [revision, setRevision] = useState(0)
  const [saving, setSaving] = useState(false)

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
    setNotice('')
    setSaving(true)
    try {
      setNames((await api.addMember(name)).members)
      setRevision(value => value + 1)
      setNotice(name + ' was added.')
      return true
    } catch (error) {
      setApiError(error.message)
      return false
    } finally {
      setSaving(false)
    }
  }

  async function removeMember(name) {
    setApiError('')
    setNotice('')
    setSaving(true)
    try {
      setNames((await api.removeMember(name)).members)
      setExpenses(items => items.filter(item => item.paidBy !== name))
      setRevision(value => value + 1)
      setNotice(name + ' was removed.')
    } catch (error) {
      setApiError(error.message)
    } finally {
      setSaving(false)
    }
  }

  async function addExpense(expenseDetails) {
    setApiError('')
    setNotice('')
    setSaving(true)
    try {
      const expense = await api.addExpense(expenseDetails)
      setExpenses((current) =>
        [...current, expense].sort(
          (left, right) => new Date(right.date) - new Date(left.date),
        ),
      )
      setRevision(value => value + 1)
      setNotice(`${expense.description} was added.`)
      return true
    } catch (error) {
      setApiError(error.message)
      return false
    } finally {
      setSaving(false)
    }
  }

  async function updateExpense(expenseId, expenseDetails) {
    setApiError('')
    setNotice('')
    setSaving(true)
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
      setRevision(value => value + 1)
      setNotice(`${updatedExpense.description} was updated.`)
      return true
    } catch (error) {
      setApiError(error.message)
      return false
    } finally {
      setSaving(false)
    }
  }

  async function deleteExpense(expenseId) {
    const expense = expenses.find((item) => item.id === expenseId)
    setApiError('')
    setNotice('')
    setSaving(true)
    try {
      await api.deleteExpense(expenseId)
      setExpenses((current) => current.filter((item) => item.id !== expenseId))
      setRevision(value => value + 1)
      if (expense) setNotice(`${expense.description} was deleted.`)
    } catch (error) {
      setApiError(error.message)
    } finally {
      setSaving(false)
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
      ) : !expenses ? (
        <p role="alert" className="api-error">{apiError} <button onClick={onBack}>Return to groups</button></p>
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

          <SettleUp api={api} key={revision} />
          {saving && <p role="status">Saving changes…</p>}
          <fieldset disabled={saving} className="dashboard-grid expense-fields">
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
          </fieldset>
        </>
      )}

    </>
  )
}
