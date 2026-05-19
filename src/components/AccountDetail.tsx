import type { Account } from '../types';

interface AccountDetailProps {
  account: Account | null;
  onClose: () => void;
}

export default function AccountDetail({ account, onClose }: AccountDetailProps) {
  if (!account) return null;

  const getHealthColor = (score: number) => {
    return score >= 70 ? 'score score--healthy' : score >= 50 ? 'score score--watch' : 'score score--risk';
  };

  const getHealthBarColor = (score: number) => {
    return score >= 70 ? 'health-fill health-fill--healthy' : score >= 50 ? 'health-fill health-fill--watch' : 'health-fill health-fill--risk';
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const healthMetrics = [
    { label: 'Usage', value: account.healthBreakdown.usage },
    { label: 'Engagement', value: account.healthBreakdown.engagement },
    { label: 'Support', value: account.healthBreakdown.support },
    { label: 'Billing', value: account.healthBreakdown.billing },
    { label: 'Sentiment', value: account.healthBreakdown.sentiment },
  ];

  return (
    <div className="drawer" role="dialog" aria-modal="true" aria-labelledby="account-detail-title">
      <div className="drawer-backdrop" onClick={onClose}></div>
      <aside className="drawer-panel">
        <div className="drawer-header">
          <div>
            <p className="eyebrow">{account.segment} Account</p>
            <h2 id="account-detail-title">{account.name}</h2>
          </div>
          <button
            onClick={onClose}
            className="icon-button"
            aria-label="Close account detail"
          >
            x
          </button>
        </div>

        <div className="drawer-body">
          <section className="detail-section">
            <div className="detail-title-row">
              <h3>Health Score</h3>
              <span className={getHealthColor(account.healthScore)}>
                {account.healthScore}%
              </span>
            </div>
            <div className="health-track health-track--large">
              <div
                className={getHealthBarColor(account.healthScore)}
                style={{ width: `${account.healthScore}%` }}
              />
            </div>

            <div className="breakdown-list">
              {healthMetrics.map((metric) => (
                <div key={metric.label} className="breakdown-item">
                  <div className="breakdown-row">
                    <span>{metric.label}</span>
                    <span className={getHealthColor(metric.value)}>
                      {metric.value}%
                    </span>
                  </div>
                  <div className="health-track">
                    <div
                      className={getHealthBarColor(metric.value)}
                      style={{ width: `${metric.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="detail-grid">
            <div>
              <p>Segment</p>
              <strong>{account.segment}</strong>
            </div>
            <div>
              <p>ARR</p>
              <strong>{formatCurrency(account.arr)}</strong>
            </div>
            <div>
              <p>Renewal Date</p>
              <strong>{account.renewalDate}</strong>
            </div>
            <div>
              <p>Days to Renewal</p>
              <strong>{account.daysToRenewal}</strong>
            </div>
            <div>
              <p>Account Owner</p>
              <strong>{account.owner}</strong>
            </div>
            <div>
              <p>Expansion Potential</p>
              <strong className={getHealthColor(account.expansionPotential)}>
                {account.expansionPotential}%
              </strong>
            </div>
          </section>

          {account.riskReason && (
            <section className="callout callout--risk">
              <h3>Risk Reason</h3>
              <div>
                <p>{account.riskReason}</p>
              </div>
            </section>
          )}

          <section className="callout callout--action">
            <h3>Recommended Next Action</h3>
            <div>
              <p>{account.recommendedAction}</p>
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}
