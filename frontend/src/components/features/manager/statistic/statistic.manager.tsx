import { useState } from 'react';
import { StatisticOverrall } from './statistic-overrall';
import { FilterBar, type Granularity } from './filter-bar';

export default function ManagerStatisticsPage() {
  const [granularity, setGranularity] = useState<Granularity>('DAY');
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([null, null]);

  return (
    <div className="p-4 md:p-6 space-y-6 text-black">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h2 className="text-3xl font-title">Statistic Manage</h2>
      </div>

      <FilterBar
        granularity={granularity}
        setGranularity={setGranularity}
        dateRange={dateRange}
        setDateRange={setDateRange}
        onApply={() => {}}
        loading={false}
      />

      <StatisticOverrall granularity={granularity} dateRange={dateRange} onApply={() => {}} />
    </div>
  );
}
