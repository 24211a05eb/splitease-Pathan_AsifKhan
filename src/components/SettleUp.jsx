import { useEffect, useState } from 'react'
import { formatCurrency } from '../utils/expenseCalculations.js'

export default function SettleUp({ api }) {
  const [payments, setPayments] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    api.getSettlements()
      .then(data => { if (active) setPayments(data.payments) })
      .catch(err => { if (active) setError(err.message) })
    return () => { active = false }
  }, [api, attempt])

  return (
    <section className="panel settlements" aria-labelledby="settle-title">
      <div>
        <p className="section-kicker">SUGGESTED PAYMENTS</p>
        <h2 id="settle-title">Settle Up</h2>
      </div>
      <div aria-live="polite">
        {error ? <div role="alert">{error}{' '}
          <button className="text-button" onClick={() => {
            setError('')
            setAttempt(value => value + 1)
          }}>Retry</button>
        </div> : !payments ? <p>Calculating payments…</p>
          : payments.length === 0 ? <strong>All settled! No payments needed.</strong>
          : <ol>{payments.map(({ from, to, amount }) => (
            <li key={JSON.stringify([from, to])}>
              <span><strong>{from}</strong> pays <strong>{to}</strong></span>
              <b>{formatCurrency(amount)}</b>
            </li>
          ))}</ol>}
      </div>
    </section>
  )
}
