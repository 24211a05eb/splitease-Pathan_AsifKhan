import { useState } from 'react'

function ExpenseForm({ members, onAddExpense }) {
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [paidBy, setPaidBy] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const cleanDescription = description.trim()
    const numericAmount = Number(amount)

    if (!cleanDescription || !amount || !paidBy) {
      setError('Add a description, amount, and payer to continue.')
      return
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Enter an amount greater than ₹0.')
      return
    }

    const added = await onAddExpense({
      description: cleanDescription,
      amount: Math.round(numericAmount * 100) / 100,
      paidBy,
    })
    if (!added) return
    setDescription('')
    setAmount('')
    setPaidBy('')
    setError('')
  }

  return (
    <form className="expense-form" onSubmit={handleSubmit}>
      <label>
        What was it for?
        <input
          maxLength={80}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="e.g. Dinner at the market"
          value={description}
        />
      </label>
      <div className="expense-form-row">
        <label>
          Amount
          <span className="currency-input">
            <span aria-hidden="true">₹</span>
            <input
              inputMode="decimal"
              min="0.01"
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0.00"
              step="0.01"
              type="number"
              value={amount}
            />
          </span>
        </label>
        <label>
          Paid by
          <select
            onChange={(event) => setPaidBy(event.target.value)}
            value={paidBy}
          >
            <option value="">Choose a member</option>
            {members.map((member) => (
              <option key={member.id} value={member.name}>
                {member.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <button
        className="button button-primary button-full"
        disabled={members.length < 2}
        type="submit"
      >
        <span aria-hidden="true">+</span> Add expense
      </button>
      {members.length < 2 && (
        <p className="form-hint">Create a group with at least two members first.</p>
      )}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </form>
  )
}

export default ExpenseForm
