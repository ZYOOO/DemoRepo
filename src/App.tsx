import { useState, useMemo } from 'react';
import SummaryMetrics from './components/SummaryMetrics';
import Filters from './components/Filters';
import AccountList from './components/AccountList';
import AccountDetail from './components/AccountDetail';
import ActionPlaybook from './components/ActionPlaybook';
import { mockAccounts } from './mockData';
import { calculateMetrics, sortRiskQueue, filterAccounts } from './metrics';
import type { Segment, HealthStatus, Account } from './types';

function App() {
  const [segmentFilter, setSegmentFilter] = useState<Segment | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<HealthStatus | 'All'>('All');
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);

  const filteredAccounts = useMemo(() => {
    return filterAccounts(mockAccounts, segmentFilter, statusFilter);
  }, [segmentFilter, statusFilter]);

  const sortedAccounts = useMemo(() => {
    return sortRiskQueue(filteredAccounts);
  }, [filteredAccounts]);

  const metrics = useMemo(() => {
    return calculateMetrics(filteredAccounts);
  }, [filteredAccounts]);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-2xl font-bold text-gray-900">Revenue Command Center</h1>
          <p className="text-sm text-gray-500 mt-1">Customer health, risk, and expansion at a glance</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SummaryMetrics metrics={metrics} />
        
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Risk Queue</h2>
        </div>

        <Filters
          segmentFilter={segmentFilter}
          setSegmentFilter={setSegmentFilter}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
        />

        <AccountList
          accounts={sortedAccounts}
          selectedAccount={selectedAccount}
          setSelectedAccount={setSelectedAccount}
        />

        <ActionPlaybook />
      </main>

      <AccountDetail
        account={selectedAccount}
        onClose={() => setSelectedAccount(null)}
      />
    </div>
  );
}

export default App;