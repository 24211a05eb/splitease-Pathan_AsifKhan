import { useEffect, useState } from 'react'
import BalanceList from './components/BalanceList.jsx'
import ExpenseForm from './components/ExpenseForm.jsx'
import ExpenseList from './components/ExpenseList.jsx'
import GroupPanel from './components/GroupPanel.jsx'
import SummaryCards from './components/SummaryCards.jsx'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import { spliteasyApi } from './api/spliteasyApi.js'
import { getExpenseSummary } from './utils/expenseCalculations.js'
import './App.css'

function App() {
  const [groupName, setGroupName, storageError] = useLocalStorage(
    'spliteasy.groupName.v1',
    '',
  )
  const [members, setMembers] = useState([])
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState('')
  const [notice, setNotice] = useState('')
  const summary = getExpenseSummary(members, expenses)

  useEffect(() => {
    let active = true

    Promise.all([spliteasyApi.getPeople(), spliteasyApi.getExpenses()])
      .then(([people, savedExpenses]) => {
        if (!active) return
        setMembers(people)
        setExpenses(savedExpenses)
        setApiError('')
      })
      .catch((error) => {
        if (active) setApiError(error.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function createGroup(name, memberNames) {
    setApiError('')

    try {
      for (const memberName of memberNames) {
        const member = await spliteasyApi.addPerson(memberName)
        setMembers((current) => [...current, member])
        setGroupName((current) => current || name)
      }
      setNotice(`${name} is ready to go.`)
      return true
    } catch (error) {
      setApiError(error.message)
      return false
    }
  }

  async function addMember(name) {
    if (members.length >= 6) return false
    setApiError('')

    try {
      const member = await spliteasyApi.addPerson(name)
      setMembers((current) => [...current, member])
      setNotice(`${name} was added to the group.`)
      return true
    } catch (error) {
      setApiError(error.message)
      return false
    }
  }

  async function removeMember(memberId) {
    const member = members.find((item) => item.id === memberId)
    if (!member) return
    setApiError('')

    try {
      await spliteasyApi.deletePerson(memberId)
      setMembers((current) => current.filter((item) => item.id !== memberId))
      setExpenses((current) =>
        current.filter((expense) => expense.paidBy !== member.name),
      )
      setNotice(`${member.name} and their expenses were removed.`)
    } catch (error) {
      setApiError(error.message)
    }
  }

  async function resetGroup() {
    if (!window.confirm('Start a new group? Your current expenses will be removed.')) {
      return
    }

    setApiError('')
    try {
      for (const member of members) {
        await spliteasyApi.deletePerson(member.id)
        setMembers((current) =>
          current.filter((item) => item.id !== member.id),
        )
        setExpenses((current) =>
          current.filter((expense) => expense.paidBy !== member.name),
        )
      }
      setGroupName('')
      setNotice('Your workspace is ready for a new group.')
    } catch (error) {
      setApiError(error.message)
    }
  }

  async function addExpense(expenseDetails) {
    setApiError('')
    try {
      const expense = await spliteasyApi.addExpense(expenseDetails)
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
      const updatedExpense = await spliteasyApi.updateExpense(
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
      await spliteasyApi.deleteExpense(expenseId)
      setExpenses((current) => current.filter((item) => item.id !== expenseId))
      if (expense) setNotice(`${expense.description} was deleted.`)
    } catch (error) {
      setApiError(error.message)
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <a className="brand" href="/" aria-label="SplitEasy home">
          <span className="brand-mark" aria-hidden="true">
            S
          </span>
          <span>SplitEasy</span>
        </a>
        <div className="header-right">
          <span className="header-note">Shared expenses, made simple.</span>
          <span className="profile-mark" aria-label="Your workspace">
            Y
          </span>
        </div>
      </header>

      <main className="dashboard">
        <section className="welcome-row">
          <div>
            <p className="eyebrow">YOUR GROUP, IN BALANCE</p>
            <h1>Shared plans, clear balances.</h1>
            <p className="welcome-copy">
              Keep the good times going. We’ll keep the numbers straight.
            </p>
          </div>
          {groupName && (
            <div className="active-group">
              <span className="group-status-dot" />
              <span>{groupName}</span>
            </div>
          )}
        </section>

        {loading ? (
          <p className="loading-message" role="status">
            Loading people and expenses…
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
            {storageError && (
              <p className="storage-warning" role="alert">
                {storageError}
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
                  key={groupName || 'no-group'}
                  expenses={expenses}
                  groupName={groupName}
                  members={members}
                  onAddMember={addMember}
                  onCreateGroup={createGroup}
                  onRemoveMember={removeMember}
                  onResetGroup={resetGroup}
                />
                <BalanceList
                  balances={summary.balances}
                  memberCount={members.length}
                />
              </aside>
            </div>
          </>
        )}

        <footer className="app-footer">
          <span>Made for the moments you share.</span>
          <span>SplitEasy · People and expenses are saved to MongoDB</span>
        </footer>
      </main>
    </div>
  )
}

export default App
