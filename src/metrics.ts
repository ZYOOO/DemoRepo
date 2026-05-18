import type { Account, HealthStatus, Segment } from './types';

export interface Metrics {
  activeCustomers: number;
  atRiskCustomers: number;
  expansionReadyCustomers: number;
  averageHealthScore: number;
  revenueAtRisk: number;
}

export function calculateMetrics(accounts: Account[]): Metrics {
  const activeCustomers = accounts.length;
  const atRiskCustomers = accounts.filter(a => a.healthStatus === 'Risk').length;
  const expansionReadyCustomers = accounts.filter(a => a.expansionPotential >= 70).length;
  const averageHealthScore = accounts.length > 0 
    ? Math.round(accounts.reduce((sum, a) => sum + a.healthScore, 0) / accounts.length)
    : 0;
  const revenueAtRisk = accounts
    .filter(a => a.healthStatus === 'Risk')
    .reduce((sum, a) => sum + a.arr, 0);

  return {
    activeCustomers,
    atRiskCustomers,
    expansionReadyCustomers,
    averageHealthScore,
    revenueAtRisk,
  };
}

export function sortRiskQueue(accounts: Account[]): Account[] {
  return [...accounts].sort((a, b) => {
    // First sort by health status: Risk first, then Watch, then Healthy
    const statusOrder = { Risk: 0, Watch: 1, Healthy: 2 };
    const statusDiff = statusOrder[a.healthStatus] - statusOrder[b.healthStatus];
    if (statusDiff !== 0) return statusDiff;

    // Then sort by days to renewal (sooner first)
    const renewalDiff = a.daysToRenewal - b.daysToRenewal;
    if (renewalDiff !== 0) return renewalDiff;

    // Then sort by ARR (higher first)
    const arrDiff = b.arr - a.arr;
    if (arrDiff !== 0) return arrDiff;

    // Stable final tie-breaker for deterministic queues across runtimes.
    return a.name.localeCompare(b.name) || a.id.localeCompare(b.id);
  });
}

export function filterAccounts(
  accounts: Account[],
  segmentFilter: Segment | 'All',
  statusFilter: HealthStatus | 'All'
): Account[] {
  return accounts.filter(account => {
    const matchesSegment = segmentFilter === 'All' || account.segment === segmentFilter;
    const matchesStatus = statusFilter === 'All' || account.healthStatus === statusFilter;
    return matchesSegment && matchesStatus;
  });
}
