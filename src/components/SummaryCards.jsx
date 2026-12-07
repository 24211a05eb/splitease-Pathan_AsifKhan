import { formatCurrency } from '../utils/expenseCalculations.js'

const cards = [
  {
    key: 'total',
    label: 'Total expenses',
    value: (summary) => formatCurrency(summary.totalExpenses),
    detail: 'Across this group',
  },
  {
    key: 'members',
    label: 'Group members',
    value: (summary, members) => members.length,
    detail: 'Sharing the plan',
  },
  {
    key: 'share',
    label: 'Equal share',
    value: (summary, members) =>
      members.length ? formatCurrency(summary.equalShare) : '—',
    detail: 'Per person',
  },
  {
    key: 'transactions',
    label: 'Transactions',
    value: (summary, members, expenses) => expenses.length,
    detail: 'Expenses recorded',
  },
]

function SummaryCards({ summary, members, expenses }) {
  return (
    <section className="summary-grid" aria-label="Expense summary">
      {cards.map((card) => (
        <article className="summary-card" key={card.key}>
          <p className="summary-label">{card.label}</p>
          <p className="summary-value">
            {card.value(summary, members, expenses)}
          </p>
          <p className="summary-detail">{card.detail}</p>
        </article>
      ))}
    </section>
  )
}

export default SummaryCards
