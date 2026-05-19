import type { Segment, HealthStatus } from '../types';

interface FiltersProps {
  segmentFilter: Segment | 'All';
  setSegmentFilter: (filter: Segment | 'All') => void;
  statusFilter: HealthStatus | 'All';
  setStatusFilter: (filter: HealthStatus | 'All') => void;
}

export default function Filters({
  segmentFilter,
  setSegmentFilter,
  statusFilter,
  setStatusFilter,
}: FiltersProps) {
  const segments: (Segment | 'All')[] = ['All', 'Enterprise', 'Scale', 'Startup'];
  const statuses: (HealthStatus | 'All')[] = ['All', 'Healthy', 'Watch', 'Risk'];

  return (
    <div className="filters" aria-label="Account filters">
      <div className="filter-field">
        <label htmlFor="segment-filter">Segment</label>
        <select
          id="segment-filter"
          value={segmentFilter}
          onChange={(e) => setSegmentFilter(e.target.value as Segment | 'All')}
        >
          {segments.map((seg) => (
            <option key={seg} value={seg}>
              {seg}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="status-filter">Health Status</label>
        <select
          id="status-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as HealthStatus | 'All')}
        >
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
