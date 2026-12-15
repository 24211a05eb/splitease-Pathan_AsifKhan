import { useState } from 'react'
import { formatCurrency } from '../utils/expenseCalculations.js'

const MIN_MEMBERS = 2
const MAX_MEMBERS = 6

function GroupPanel({
  groupName,
  members,
  expenses,
  onCreateGroup,
  onAddMember,
  onRemoveMember,
  onResetGroup,
}) {
  const [draftGroupName, setDraftGroupName] = useState('')
  const [firstMember, setFirstMember] = useState('')
  const [secondMember, setSecondMember] = useState('')
  const [newMemberName, setNewMemberName] = useState('')
  const [error, setError] = useState('')

  async function handleCreateGroup(event) {
    event.preventDefault()
    const names = [firstMember.trim(), secondMember.trim()]

    if (!draftGroupName.trim() || names.some((name) => !name)) {
      setError('Enter a group name and both member names.')
      return
    }

    if (new Set(names.map((name) => name.toLocaleLowerCase())).size !== names.length) {
      setError('Member names must be unique.')
      return
    }

    if (await onCreateGroup(draftGroupName.trim(), names)) {
      setError('')
    }
  }

  async function handleAddMember(event) {
    event.preventDefault()
    const name = newMemberName.trim()

    if (!name) {
      setError('Enter a member name.')
      return
    }

    if (members.some((member) => member.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
      setError('That member is already in this group.')
      return
    }

    if (await onAddMember(name)) {
      setNewMemberName('')
      setError('')
    }
  }

  function handleRemoveMember(member) {
    const hasPaidExpenses = expenses.some((expense) => expense.paidBy === member.name)
    if (members.length <= MIN_MEMBERS) return
    if (
      hasPaidExpenses &&
      !window.confirm(`Removing ${member.name} will also delete their expenses. Continue?`)
    ) {
      return
    }
    onRemoveMember(member.id)
  }

  return (
    <section className="panel group-panel" aria-labelledby="group-title">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">THE PEOPLE</p>
          <h2 id="group-title">{groupName || 'Your group'}</h2>
        </div>
        {groupName && (
          <span className="member-count">
            {members.length}/{MAX_MEMBERS}
          </span>
        )}
      </div>

      {!groupName ? (
        <form className="stacked-form" onSubmit={handleCreateGroup}>
          <label>
            Group name
            <input
              autoComplete="organization"
              maxLength={50}
              onChange={(event) => setDraftGroupName(event.target.value)}
              placeholder="e.g. Jaipur weekend"
              value={draftGroupName}
            />
          </label>
          <div className="member-input-grid">
            <label>
              First member
              <input
                autoComplete="name"
                maxLength={40}
                onChange={(event) => setFirstMember(event.target.value)}
                placeholder="Name"
                value={firstMember}
              />
            </label>
            <label>
              Second member
              <input
                maxLength={40}
                onChange={(event) => setSecondMember(event.target.value)}
                placeholder="Name"
                value={secondMember}
              />
            </label>
          </div>
          <p className="form-hint">Groups can have 2–6 members.</p>
          <button className="button button-primary button-full" type="submit">
            Create group
          </button>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </form>
      ) : (
        <>
          <div className="member-list">
            {members.map((member) => {
              const hasPaidExpenses = expenses.some(
                (expense) => expense.paidBy === member.name,
              )
              const canRemove = members.length > MIN_MEMBERS

              return (
                <div className="member-row" key={member.id}>
                  <span className="avatar">{member.name.charAt(0).toUpperCase()}</span>
                  <span className="member-name">{member.name}</span>
                  {hasPaidExpenses && (
                    <span className="member-paid">
                      {formatCurrency(
                        expenses
                          .filter((expense) => expense.paidBy === member.name)
                          .reduce((total, expense) => total + Number(expense.amount), 0),
                      )}
                    </span>
                  )}
                  <button
                    aria-label={`Remove ${member.name} from the group`}
                    className="icon-button"
                    disabled={!canRemove}
                    onClick={() => handleRemoveMember(member)}
                    title={
                      canRemove
                        ? hasPaidExpenses
                          ? `Remove ${member.name} and their expenses`
                          : `Remove ${member.name}`
                        : 'A group needs at least two members'
                    }
                    type="button"
                  >
                    <span aria-hidden="true">×</span>
                  </button>
                </div>
              )
            })}
          </div>

          {members.length < MAX_MEMBERS && (
            <form className="inline-form add-member-form" onSubmit={handleAddMember}>
              <label className="visually-hidden" htmlFor="new-member">
                Add a member
              </label>
              <input
                id="new-member"
                maxLength={40}
                onChange={(event) => setNewMemberName(event.target.value)}
                placeholder="Add someone to the group"
                value={newMemberName}
              />
              <button className="button button-secondary" type="submit">
                Add
              </button>
            </form>
          )}
          <div className="group-footer">
            <span>{MAX_MEMBERS - members.length} spots remaining</span>
            <button className="text-button" onClick={onResetGroup} type="button">
              Start a new group
            </button>
          </div>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </>
      )}
    </section>
  )
}

export default GroupPanel
