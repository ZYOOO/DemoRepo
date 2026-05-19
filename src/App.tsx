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
    <div className="app-shell">
      <header className="app-header">
        <div className="page-container header-content">
          <div>
            <p className="eyebrow">Customer Success Dashboard</p>
            <h1>Revenue Command Center</h1>
          </div>
          <p className="header-copy">Prioritize renewal risk, expansion signals, and owner accountability for today's account actions.</p>
        </div>
      </header>

      <main className="page-container main-grid">
        <SummaryMetrics metrics={metrics} />
        
        <div className="section-heading">
          <div>
            <p className="eyebrow">Today</p>
            <h2>Risk Queue</h2>
          </div>
          <span className="queue-count">{sortedAccounts.length} accounts visible</span>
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
