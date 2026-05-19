import type { Account } from '../types';

interface AccountListProps {
  accounts: Account[];
  selectedAccount: Account | null;
  setSelectedAccount: (account: Account | null) => void;
}

export default function AccountList({ accounts, selectedAccount, setSelectedAccount }: AccountListProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Healthy':
        return 'badge badge--healthy';
      case 'Watch':
        return 'badge badge--watch';
      case 'Risk':
        return 'badge badge--risk';
      default:
        return 'badge';
    }
  };

  const getSegmentColor = (segment: string) => {
    switch (segment) {
      case 'Enterprise':
        return 'badge badge--enterprise';
      case 'Scale':
        return 'badge badge--scale';
      case 'Startup':
        return 'badge badge--startup';
      default:
        return 'badge';
    }
  };

  const getHealthBarTone = (score: number) => {
    return score >= 70 ? 'health-fill health-fill--healthy' : score >= 50 ? 'health-fill health-fill--watch' : 'health-fill health-fill--risk';
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <section className="table-card" aria-label="Prioritized account risk queue">
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Account</th>
              <th>Segment</th>
              <th>Health</th>
              <th>ARR</th>
              <th>Renewal</th>
              <th>Owner</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((account) => (
              <tr
                key={account.id}
                onClick={() => setSelectedAccount(account)}
                className={selectedAccount?.id === account.id ? 'is-selected' : ''}
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setSelectedAccount(account);
                  }
                }}
              >
                <td>
                  <div className="account-name">{account.name}</div>
                  <div className="account-subtext">{account.healthStatus === 'Risk' ? account.riskReason : account.recommendedAction}</div>
                </td>
                <td>
                  <span className={getSegmentColor(account.segment)}>
                    {account.segment}
                  </span>
                </td>
                <td>
                  <div className="health-cell">
                    <div className="health-track">
                      <div
                        className={getHealthBarTone(account.healthScore)}
                        style={{ width: `${account.healthScore}%` }}
                      />
                    </div>
                    <span className={getStatusColor(account.healthStatus)}>
                      {account.healthScore}%
                    </span>
                  </div>
                </td>
                <td className="numeric-cell">
                  {formatCurrency(account.arr)}
                </td>
                <td>
                  <div>{account.renewalDate}</div>
                  <div className="account-subtext">{account.daysToRenewal} days</div>
                </td>
                <td>
                  {account.owner}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
