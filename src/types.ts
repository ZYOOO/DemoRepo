export type Segment = 'Enterprise' | 'Scale' | 'Startup';
export type HealthStatus = 'Healthy' | 'Watch' | 'Risk';

export interface HealthBreakdown {
  usage: number;
  engagement: number;
  support: number;
  billing: number;
  sentiment: number;
}

export interface Account {
  id: string;
  name: string;
  segment: Segment;
  healthScore: number;
  healthStatus: HealthStatus;
  healthBreakdown: HealthBreakdown;
  arr: number;
  renewalDate: string;
  daysToRenewal: number;
  owner: string;
  riskReason?: string;
  expansionPotential: number;
  recommendedAction: string;
  notes?: string;
}