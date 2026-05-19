import type { Metrics } from '../metrics';

interface SummaryMetricsProps {
  metrics: Metrics;
}

export default function SummaryMetrics({ metrics }: SummaryMetricsProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const cards = [
    {
      label: 'Active Customers',
      value: metrics.activeCustomers,
      tone: 'info',
    },
    {
      label: 'At-Risk Customers',
      value: metrics.atRiskCustomers,
      tone: 'danger',
    },
    {
      label: 'Expansion-Ready',
      value: metrics.expansionReadyCustomers,
      tone: 'success',
    },
    {
      label: 'Average Health Score',
      value: `${metrics.averageHealthScore}%`,
      tone: metrics.averageHealthScore >= 70 ? 'success' : metrics.averageHealthScore >= 50 ? 'warning' : 'danger',
    },
    {
      label: 'Revenue at Risk',
      value: formatCurrency(metrics.revenueAtRisk),
      tone: 'danger',
    },
  ];

  return (
    <section className="metric-grid" aria-label="Revenue command center summary">
      {cards.map((card, index) => (
        <article key={index} className={`metric-card metric-card--${card.tone}`}>
          <p className="metric-label">{card.label}</p>
          <p className="metric-value">
            {card.value}
          </p>
        </article>
      ))}
    </section>
  );
}
