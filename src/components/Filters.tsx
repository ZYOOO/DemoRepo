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
    <div className="flex flex-col md:flex-row gap-4 mb-6">
      <div className="flex flex-col">
        <label className="text-sm font-medium text-gray-700 mb-1">Segment</label>
        <select
          value={segmentFilter}
          onChange={(e) => setSegmentFilter(e.target.value as Segment | 'All')}
          className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          {segments.map((seg) => (
            <option key={seg} value={seg}>
              {seg}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col">
        <label className="text-sm font-medium text-gray-700 mb-1">Health Status</label>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as HealthStatus | 'All')}
          className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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