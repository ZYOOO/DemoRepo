import { describe, expect, test } from 'vitest';
import { calculateMetrics, sortRiskQueue, filterAccounts } from './metrics';
import { mockAccounts } from './mockData';

describe('metrics calculation', () => {
  test('calculates all metrics correctly from mock data', () => {
    const metrics = calculateMetrics(mockAccounts);
    
    expect(metrics.activeCustomers).toBe(8);
    expect(metrics.atRiskCustomers).toBe(3);
    expect(metrics.expansionReadyCustomers).toBe(2); // Beta Industries (75) and Delta Scale (80)
    expect(metrics.averageHealthScore).toBe(62); // (35+88+58+72+42+92+28+78)/8 = 493/8 = 61.625 → 62
    expect(metrics.revenueAtRisk).toBe(120000 + 95000 + 50000); // 265000
  });

  test('handles empty account list', () => {
    const metrics = calculateMetrics([]);
    
    expect(metrics.activeCustomers).toBe(0);
    expect(metrics.atRiskCustomers).toBe(0);
    expect(metrics.expansionReadyCustomers).toBe(0);
    expect(metrics.averageHealthScore).toBe(0);
    expect(metrics.revenueAtRisk).toBe(0);
  });
});

describe('risk queue sorting', () => {
  test('sorts accounts by risk priority correctly', () => {
    const sorted = sortRiskQueue(mockAccounts);
    
    // First 3 should be Risk status
    expect(sorted[0].healthStatus).toBe('Risk');
    expect(sorted[1].healthStatus).toBe('Risk');
    expect(sorted[2].healthStatus).toBe('Risk');
    
    // Risk accounts sorted by days to renewal ascending, then ARR descending
    expect(sorted[0].name).toBe('Eta Solutions'); // 15 days, $50k
    expect(sorted[1].name).toBe('Acme Corp'); // 20 days, $120k
    expect(sorted[2].name).toBe('Epsilon Enterprises'); // 35 days, $95k
    
    // Next should be Watch status
    expect(sorted[3].healthStatus).toBe('Watch');
    expect(sorted[4].healthStatus).toBe('Watch');
    
    // Watch sorted by days to renewal
    expect(sorted[3].name).toBe('Gamma Startup'); // 45 days
    expect(sorted[4].name).toBe('Delta Scale'); // 91 days
    
    // Last should be Healthy status
    expect(sorted[5].healthStatus).toBe('Healthy');
    expect(sorted[6].healthStatus).toBe('Healthy');
    expect(sorted[7].healthStatus).toBe('Healthy');
  });

  test('uses account name and id as deterministic tie-breakers', () => {
    const sorted = sortRiskQueue([
      { ...mockAccounts[0], id: 'b', name: 'Atlas Labs', daysToRenewal: 30, arr: 100000 },
      { ...mockAccounts[0], id: 'c', name: 'Beacon Co', daysToRenewal: 30, arr: 100000 },
      { ...mockAccounts[0], id: 'a', name: 'Atlas Labs', daysToRenewal: 30, arr: 100000 },
    ]);

    expect(sorted.map(account => account.id)).toEqual(['a', 'b', 'c']);
  });
});

describe('account filtering', () => {
  test('filters by segment correctly', () => {
    const enterpriseAccounts = filterAccounts(mockAccounts, 'Enterprise', 'All');
    expect(enterpriseAccounts.length).toBe(3);
    expect(enterpriseAccounts.every(a => a.segment === 'Enterprise')).toBe(true);
    
    const scaleAccounts = filterAccounts(mockAccounts, 'Scale', 'All');
    expect(scaleAccounts.length).toBe(3);
    
    const startupAccounts = filterAccounts(mockAccounts, 'Startup', 'All');
    expect(startupAccounts.length).toBe(2);
  });

  test('filters by status correctly', () => {
    const riskAccounts = filterAccounts(mockAccounts, 'All', 'Risk');
    expect(riskAccounts.length).toBe(3);
    expect(riskAccounts.every(a => a.healthStatus === 'Risk')).toBe(true);
    
    const healthyAccounts = filterAccounts(mockAccounts, 'All', 'Healthy');
    expect(healthyAccounts.length).toBe(3);
    
    const watchAccounts = filterAccounts(mockAccounts, 'All', 'Watch');
    expect(watchAccounts.length).toBe(2);
  });

  test('combines segment and status filters correctly', () => {
    const enterpriseRisk = filterAccounts(mockAccounts, 'Enterprise', 'Risk');
    expect(enterpriseRisk.length).toBe(2);
    expect(enterpriseRisk.map(a => a.name)).toEqual(expect.arrayContaining(['Acme Corp', 'Epsilon Enterprises']));
  });
});
