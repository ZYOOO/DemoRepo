import type { Account } from '../types';

interface AccountDetailProps {
  account: Account | null;
  onClose: () => void;
}

export default function AccountDetail({ account, onClose }: AccountDetailProps) {
  if (!account) return null;

  const getHealthColor = (score: number) => {
    return score >= 70 ? 'text-green-600' : score >= 50 ? 'text-yellow-600' : 'text-red-600';
  };

  const getHealthBarColor = (score: number) => {
    return score >= 70 ? 'bg-green-500' : score >= 50 ? 'bg-yellow-500' : 'bg-red-500';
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
    <div className="fixed inset-0 overflow-hidden z-50">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-black bg-opacity-50 transition-opacity" onClick={onClose}></div>
        <div className="fixed inset-y-0 right-0 pl-10 max-w-full flex">
          <div className="w-screen max-w-md">
            <div className="h-full flex flex-col bg-white shadow-xl overflow-y-auto">
              <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900">{account.name}</h2>
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-500 focus:outline-none"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="flex-1 px-6 py-6 space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">Health Score</h3>
                    <span className={`text-2xl font-bold ${getHealthColor(account.healthScore)}`}>
                      {account.healthScore}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                    <div
                      className={`h-3 rounded-full ${getHealthBarColor(account.healthScore)}`}
                      style={{ width: `${account.healthScore}%` }}
                    />
                  </div>

                  <div className="space-y-3">
                    {healthMetrics.map((metric) => (
                      <div key={metric.label}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600">{metric.label}</span>
                          <span className={`font-medium ${getHealthColor(metric.value)}`}>
                            {metric.value}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${getHealthBarColor(metric.value)}`}
                            style={{ width: `${metric.value}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Segment</p>
                    <p className="font-medium text-gray-900">{account.segment}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">ARR</p>
                    <p className="font-medium text-gray-900">{formatCurrency(account.arr)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Renewal Date</p>
                    <p className="font-medium text-gray-900">{account.renewalDate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Days to Renewal</p>
                    <p className="font-medium text-gray-900">{account.daysToRenewal}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Account Owner</p>
                    <p className="font-medium text-gray-900">{account.owner}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Expansion Potential</p>
                    <p className={`font-medium ${getHealthColor(account.expansionPotential)}`}>
                      {account.expansionPotential}%
                    </p>
                  </div>
                </div>

                {account.riskReason && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Risk Reason</h3>
                    <div className="bg-red-50 border border-red-200 rounded-md p-3">
                      <p className="text-red-800">{account.riskReason}</p>
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Recommended Next Action</h3>
                  <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                    <p className="text-blue-800">{account.recommendedAction}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}