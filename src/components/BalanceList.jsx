import { formatCurrency } from '../utils/expenseCalculations.js'

function BalanceList({ balances, memberCount }) {
  return (
    <section className="panel balance-panel" aria-labelledby="balances-title">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">FAIR AND SQUARE</p>
          <h2 id="balances-title">Member balances</h2>
        </div>
      </div>

      {memberCount === 0 ? (
        <div className="empty-state compact-empty">
          <p className="empty-title">Your balances will show up here</p>
          <p className="empty-copy">Create a group to see each person’s share.</p>
        </div>
      ) : (
        <div className="balance-list">
          {balances.map((member) => (
            <article className="balance-row" key={member.id}>
              <span className="avatar">{member.name.charAt(0).toUpperCase()}</span>
              <div className="balance-person">
                <p className="member-name">{member.name}</p>
                <p className="balance-paid">
                  Paid {formatCurrency(member.paid)} · share{' '}
                  {formatCurrency(member.equalShare)}
                </p>
              </div>
              <div className={`balance-status ${member.status}`}>
                <strong>
                  {member.status === 'gets-back'
                    ? `+${formatCurrency(member.netBalance)}`
                    : member.status === 'owes'
                      ? `−${formatCurrency(Math.abs(member.netBalance))}`
                      : formatCurrency(0)}
                </strong>
                <span>
                  {member.status === 'gets-back'
                    ? 'Gets back'
                    : member.status === 'owes'
                      ? 'Owes'
                      : 'Settled'}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default BalanceList
