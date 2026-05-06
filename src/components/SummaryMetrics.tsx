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
      color: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'At-Risk Customers',
      value: metrics.atRiskCustomers,
      color: 'bg-red-50 text-red-700',
    },
    {
      label: 'Expansion-Ready',
      value: metrics.expansionReadyCustomers,
      color: 'bg-green-50 text-green-700',
    },
    {
      label: 'Average Health Score',
      value: `${metrics.averageHealthScore}%`,
      color: metrics.averageHealthScore >= 70 ? 'bg-green-50 text-green-700' : metrics.averageHealthScore >= 50 ? 'bg-yellow-50 text-yellow-700' : 'bg-red-50 text-red-700',
    },
    {
      label: 'Revenue at Risk',
      value: formatCurrency(metrics.revenueAtRisk),
      color: 'bg-red-50 text-red-700',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
      {cards.map((card, index) => (
        <div key={index} className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
          <p className="text-sm text-gray-500 font-medium mb-1">{card.label}</p>
          <p className={`text-2xl font-bold ${card.color.split(' ')[1]} bg-opacity-10 px-2 py-1 rounded inline-block`}>
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
}