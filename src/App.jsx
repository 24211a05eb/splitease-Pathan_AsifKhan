import { useState } from 'react'
import BalanceList from './components/BalanceList.jsx'
import ExpenseForm from './components/ExpenseForm.jsx'
import ExpenseList from './components/ExpenseList.jsx'
import GroupPanel from './components/GroupPanel.jsx'
import SummaryCards from './components/SummaryCards.jsx'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import { getExpenseSummary } from './utils/expenseCalculations.js'
import './App.css'

const INITIAL_WORKSPACE = {
  groupName: '',
  members: [],
  expenses: [],
}

function App() {
  const [workspace, setWorkspace, storageError] = useLocalStorage(
    'spliteasy.workspace.v1',
    INITIAL_WORKSPACE,
  )
  const [notice, setNotice] = useState('')
  const summary = getExpenseSummary(workspace.members, workspace.expenses)

  function createGroup(groupName, memberNames) {
    const members = memberNames.map((name) => ({
      id: crypto.randomUUID(),
      name,
    }))
    setWorkspace((current) => ({ ...current, groupName, members }))
    setNotice(`${groupName} is ready to go.`)
  }

  function addMember(name) {
    if (workspace.members.length >= 6) return
    const member = { id: crypto.randomUUID(), name }
    setWorkspace((current) => ({
      ...current,
      members: [...current.members, member],
    }))
    setNotice(`${name} was added to the group.`)
  }

  function removeMember(memberId) {
    const member = workspace.members.find((item) => item.id === memberId)
    setWorkspace((current) => ({
      ...current,
      members: current.members.filter((item) => item.id !== memberId),
    }))
    if (member) setNotice(`${member.name} was removed from the group.`)
  }

  function resetGroup() {
    if (!window.confirm('Start a new group? Your current expenses will be removed.')) {
      return
    }
    setWorkspace(INITIAL_WORKSPACE)
    setNotice('Your workspace is ready for a new group.')
  }

  function addExpense(expenseDetails) {
    const expense = {
      ...expenseDetails,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    setWorkspace((current) => ({
      ...current,
      expenses: [...current.expenses, expense],
    }))
    setNotice(`${expense.description} was added.`)
  }

  function deleteExpense(expenseId) {
    const expense = workspace.expenses.find((item) => item.id === expenseId)
    setWorkspace((current) => ({
      ...current,
      expenses: current.expenses.filter((item) => item.id !== expenseId),
    }))
    if (expense) setNotice(`${expense.description} was deleted.`)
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
          {workspace.groupName && (
            <div className="active-group">
              <span className="group-status-dot" />
              <span>{workspace.groupName}</span>
            </div>
          )}
        </section>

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

        <SummaryCards
          expenses={workspace.expenses}
          members={workspace.members}
          summary={summary}
        />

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
              <ExpenseForm members={workspace.members} onAddExpense={addExpense} />
            </section>

            <ExpenseList
              expenses={workspace.expenses}
              members={workspace.members}
              onDeleteExpense={deleteExpense}
            />
          </div>

          <aside className="dashboard-side-column">
            <GroupPanel
              key={workspace.groupName || 'no-group'}
              expenses={workspace.expenses}
              groupName={workspace.groupName}
              members={workspace.members}
              onAddMember={addMember}
              onCreateGroup={createGroup}
              onRemoveMember={removeMember}
              onResetGroup={resetGroup}
            />
            <BalanceList
              balances={summary.balances}
              memberCount={workspace.members.length}
            />
          </aside>
        </div>

        <footer className="app-footer">
          <span>Made for the moments you share.</span>
          <span>SplitEasy · Your data stays on this device</span>
        </footer>
      </main>
    </div>
  )
}

export default App
